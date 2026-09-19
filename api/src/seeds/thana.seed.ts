import 'dotenv/config';

import crypto from 'crypto';
import mongoose from 'mongoose';

import { District } from '../models/district.model';
import { Division } from '../models/division.model';
import { Upazila } from '../models/upazila.model';

const THANA_SOURCE_URL =
  'https://raw.githubusercontent.com/goshamishagar/Bangladesh-Administrative-Data/main/thana/thana_01_directory.csv';

interface ThanaSourceRecord {
  Division: string;
  District: string;
  'Thana / Police Station': string;
  'Thana Type': string;
}

const normalizeName = (value: string): string => value.trim().replace(/\s+/g, ' ').toLowerCase();

const normalizeKey = (value: string): string => normalizeName(value).replace(/[^a-z0-9]+/g, '');

const DIVISION_ALIASES: Record<string, string> = {
  barisal: 'barishal',
  chittagong: 'chattogram',
};

const DISTRICT_ALIASES: Record<string, string> = {
  barisal: 'barishal',
  chittagong: 'chattogram',
  comilla: 'cumilla',
  jessore: 'jashore',
  bogra: 'bogura',
  netrokona: 'netrakona',
  chapainawabganj: 'chapainababganj',
};

const resolveDivisionKey = (value: string): string => {
  const key = normalizeKey(value);

  return DIVISION_ALIASES[key] ?? key;
};

const resolveDistrictKey = (value: string): string => {
  const key = normalizeKey(value);

  return DISTRICT_ALIASES[key] ?? key;
};

const generateThanaCode = (districtId: mongoose.Types.ObjectId, thanaName: string): string => {
  const source = `${districtId.toString()}:${normalizeName(thanaName)}`;

  const hash = crypto.createHash('sha1').update(source).digest('hex').slice(0, 24);

  return `TH-${hash}`;
};

const fetchThanaData = async (): Promise<ThanaSourceRecord[]> => {
  console.log('Fetching Bangladesh police thana data...');

  const response = await fetch(THANA_SOURCE_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch thana data: ${response.status} ${response.statusText}`);
  }

  const csv = await response.text();

  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('Thana source CSV is empty or invalid.');
  }

  const headers = lines[0].split(',').map((header) => header.trim());

  const divisionIndex = headers.indexOf('Division');
  const districtIndex = headers.indexOf('District');
  const thanaIndex = headers.indexOf('Thana / Police Station');
  const typeIndex = headers.indexOf('Thana Type');

  if (divisionIndex === -1 || districtIndex === -1 || thanaIndex === -1 || typeIndex === -1) {
    throw new Error(`Unexpected thana CSV headers. Found: ${headers.join(', ')}`);
  }

  return lines.slice(1).map((line) => {
    const columns = line.split(',').map((value) => value.trim().replace(/^"|"$/g, ''));

    return {
      Division: columns[divisionIndex],
      District: columns[districtIndex],
      'Thana / Police Station': columns[thanaIndex],
      'Thana Type': columns[typeIndex],
    };
  });
};

const seedThanas = async (sourceRecords: ThanaSourceRecord[]): Promise<void> => {
  const [divisions, districts, canonicalUpazilas, existingThanas] = await Promise.all([
    Division.find({
      isActive: true,
    }).lean(),

    District.find({
      isActive: true,
    }).lean(),

    /*
     * location.seed.ts is the canonical source for
     * administrative UPAZILA records.
     *
     * We must never create a THANA when the same
     * district already has a canonical UPAZILA
     * with the same normalized name.
     */
    Upazila.find({
      type: 'UPAZILA',
      isActive: true,
    })
      .select('_id district name code type isActive')
      .lean(),

    /*
     * Load existing THANA records once so we can
     * reconcile names using normalized matching
     * instead of querying MongoDB inside every loop.
     */
    Upazila.find({
      type: 'THANA',
    })
      .select('_id district name code type isActive')
      .lean(),
  ]);

  const divisionMap = new Map(
    divisions.map((division) => [normalizeKey(division.name), division._id]),
  );

  const districtMap = new Map(
    districts.map((district) => [
      `${district.division.toString()}:${normalizeKey(district.name)}`,
      district._id,
    ]),
  );

  /*
   * Canonical administrative UPAZILA map.
   *
   * Example:
   * Dhaka District + Savar
   * Dhaka District + Dhamrai
   * Dhaka District + Dohar
   *
   * These must remain UPAZILA, even if the police
   * source also contains them.
   */
  const canonicalUpazilaMap = new Map(
    canonicalUpazilas.map((upazila) => [
      `${upazila.district.toString()}:${normalizeName(upazila.name)}`,
      upazila._id,
    ]),
  );

  /*
   * Existing THANA map.
   *
   * We use normalized names so differences in casing
   * or extra spaces do not create duplicates.
   */
  const existingThanaMap = new Map(
    existingThanas.map((thana) => [
      `${thana.district.toString()}:${normalizeName(thana.name)}`,
      thana,
    ]),
  );

  /*
   * Only generated TH-* records from this seed are
   * candidates for stale deactivation.
   */
  const sourceCodes = new Set<string>();

  let created = 0;
  let updated = 0;
  let skipped = 0;
  let skippedAdministrativeUpazila = 0;

  for (const record of sourceRecords) {
    const divisionName = record.Division;
    const districtName = record.District;
    const thanaName = record['Thana / Police Station'];

    if (!divisionName || !districtName || !thanaName) {
      skipped++;
      continue;
    }

    const divisionKey = resolveDivisionKey(divisionName);

    const divisionId = divisionMap.get(divisionKey);

    if (!divisionId) {
      console.warn(`Skipping thana "${thanaName}": division not found: ${divisionName}`);

      skipped++;
      continue;
    }

    const districtKey = resolveDistrictKey(districtName);

    const districtId = districtMap.get(`${divisionId.toString()}:${districtKey}`);

    if (!districtId) {
      console.warn(`Skipping thana "${thanaName}": district not found: ${districtName}`);

      skipped++;
      continue;
    }

    const normalizedThanaName = normalizeName(thanaName);

    const locationKey = `${districtId.toString()}:${normalizedThanaName}`;

    /*
     * IMPORTANT:
     *
     * If this name already exists as a canonical UPAZILA,
     * the administrative location wins.
     *
     * This fixes records such as:
     * - Dhamrai
     * - Dohar
     * - Keraniganj Model
     * - Nawabganj Dhaka
     * - Savar
     *
     * They should NOT become THANA records.
     */
    if (canonicalUpazilaMap.has(locationKey)) {
      skippedAdministrativeUpazila++;

      console.log(
        `Skipping "${thanaName}" in "${districtName}": canonical UPAZILA already exists.`,
      );

      continue;
    }

    const code = generateThanaCode(districtId, thanaName);

    sourceCodes.add(code);

    const existing = existingThanaMap.get(locationKey);

    if (existing) {
      existingThanaMap.set(locationKey, {
        ...existing,
        code,
        type: 'THANA',
        isActive: true,
      });

      await Upazila.updateOne(
        {
          _id: existing._id,
        },
        {
          $set: {
            code,
            type: 'THANA',
            isActive: true,
          },
        },
      );

      updated++;
      continue;
    }

    await Upazila.create({
      district: districtId,
      name: thanaName,
      code,
      type: 'THANA',
      isActive: true,
    });

    created++;
  }

  /*
   * Deactivate stale generated THANA records.
   *
   * Only TH-* records are affected.
   *
   * UPAZILA records are completely untouched.
   * Manually created/custom THANA records are also
   * preserved because they do not use the generated
   * TH-* code format.
   */
  await Upazila.updateMany(
    {
      type: 'THANA',
      code: {
        $regex: /^TH-/,
        $nin: [...sourceCodes],
      },
    },
    {
      $set: {
        isActive: false,
      },
    },
  );

  console.log('');
  console.log('Thana seed result:');
  console.log(`  Created                       : ${created}`);
  console.log(`  Updated                       : ${updated}`);
  console.log(`  Skipped                       : ${skipped}`);
  console.log(`  Skipped canonical UPAZILA     : ${skippedAdministrativeUpazila}`);
};

const verifyThanas = async (): Promise<void> => {
  const activeThanas = await Upazila.countDocuments({
    type: 'THANA',
    isActive: true,
  });

  const activeUpazilas = await Upazila.countDocuments({
    type: 'UPAZILA',
    isActive: true,
  });

  const activeDivisions = await Division.countDocuments({
    isActive: true,
  });

  const activeDistricts = await District.countDocuments({
    isActive: true,
  });

  console.log('');
  console.log('Thana seed verification:');
  console.log(`  Active divisions : ${activeDivisions}`);
  console.log(`  Active districts : ${activeDistricts}`);
  console.log(`  Active upazilas  : ${activeUpazilas}`);
  console.log(`  Active thanas    : ${activeThanas}`);
};

const run = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not configured.');
    }

    await mongoose.connect(mongoUri);

    console.log('Connected to MongoDB.');

    const records = await fetchThanaData();

    console.log(`Fetched ${records.length} police thana records.`);

    if (records.length < 700) {
      throw new Error(`Unexpectedly low thana count: ${records.length}. Aborting seed.`);
    }

    console.log('Seeding thanas...');

    await seedThanas(records);

    await verifyThanas();

    console.log('');
    console.log('Bangladesh police thana seed completed successfully.');

    await mongoose.disconnect();

    console.log('Disconnected from MongoDB.');
  } catch (error) {
    console.error('Thana seed failed:', error);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
};

void run();
