import 'dotenv/config';

import mongoose from 'mongoose';

import { District, Upazila } from '../models';

const SOURCE_URL =
  'https://raw.githubusercontent.com/imran110219/geo-vault/refs/heads/main/data/countries/bd/formats/upazilas/upazilas.json';

interface SourceRecord {
  id?: string;
  district_id?: string;
  name?: string;
  bn_name?: string;
  is_city?: string | boolean | number;
}

interface PhpMyAdminTable {
  type?: string;
  name?: string;
  data?: SourceRecord[];
}

const normalizeName = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[.'’‘"`]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\bmodel\b/g, '')
    .replace(/\bthana\b/g, '')
    .trim();

const isCityRecord = (record: SourceRecord) =>
  record.is_city === true ||
  record.is_city === 'true' ||
  record.is_city === 1 ||
  record.is_city === '1';

const inspectSourceDistrictIdentity = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  console.log('Fetching source...');

  const response = await fetch(SOURCE_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch source: ${response.status} ${response.statusText}`);
  }

  const source = (await response.json()) as PhpMyAdminTable[];

  const table = source.find((item) => item && typeof item === 'object' && Array.isArray(item.data));

  const records = table?.data ?? [];

  console.log('');
  console.log('Connecting to MongoDB...');

  await mongoose.connect(mongoUri);

  console.log('Connected.');

  const districts = await District.find({
    isActive: true,
  })
    .select({
      _id: 1,
      name: 1,
      code: 1,
    })
    .sort({
      name: 1,
    })
    .lean();

  const upazilas = await Upazila.find({
    isActive: true,
  })
    .select({
      _id: 1,
      district: 1,
      name: 1,
      type: 1,
      code: 1,
    })
    .lean();

  const upazilaNamesByDistrict = new Map<string, Set<string>>();

  for (const upazila of upazilas) {
    const districtId = upazila.district.toString();

    const names = upazilaNamesByDistrict.get(districtId) ?? new Set<string>();

    names.add(normalizeName(upazila.name));

    upazilaNamesByDistrict.set(districtId, names);
  }

  const sourceDistricts = new Map<string, SourceRecord[]>();

  for (const record of records) {
    const sourceDistrictId = record.district_id;

    if (!sourceDistrictId) {
      continue;
    }

    const existing = sourceDistricts.get(sourceDistrictId) ?? [];

    existing.push(record);

    sourceDistricts.set(sourceDistrictId, existing);
  }

  console.log('');
  console.log('==============================');
  console.log('SOURCE DISTRICT IDENTITY');
  console.log('==============================');

  for (const [sourceDistrictId, sourceRecords] of [...sourceDistricts.entries()].sort(
    ([a], [b]) => Number(a) - Number(b),
  )) {
    const cityRecords = sourceRecords.filter(isCityRecord);

    const nonCityRecords = sourceRecords.filter((record) => !isCityRecord(record));

    const candidates: Array<{
      district: (typeof districts)[number];
      matches: number;
      matchedNames: string[];
    }> = [];

    for (const district of districts) {
      const dbNames = upazilaNamesByDistrict.get(district._id.toString()) ?? new Set<string>();

      const matchedNames: string[] = [];

      for (const record of sourceRecords) {
        const sourceName = record.name;

        if (!sourceName) {
          continue;
        }

        if (dbNames.has(normalizeName(sourceName))) {
          matchedNames.push(sourceName);
        }
      }

      if (matchedNames.length > 0) {
        candidates.push({
          district,
          matches: matchedNames.length,
          matchedNames,
        });
      }
    }

    candidates.sort((a, b) => b.matches - a.matches);

    console.log('');

    console.log(
      JSON.stringify(
        {
          sourceDistrictId,
          totalRecords: sourceRecords.length,
          cityRecords: cityRecords.length,
          nonCityRecords: nonCityRecords.length,

          candidates: candidates.slice(0, 5).map((candidate) => ({
            districtId: candidate.district._id.toString(),
            districtName: candidate.district.name,
            districtCode: candidate.district.code,
            matches: candidate.matches,
            matchedNames: candidate.matchedNames.slice(0, 15),
          })),

          sourceSample: sourceRecords.slice(0, 10).map((record) => ({
            id: record.id,
            name: record.name,
            isCity: isCityRecord(record),
          })),
        },
        null,
        2,
      ),
    );
  }

  console.log('');
  console.log('==============================');

  await mongoose.disconnect();

  console.log('Disconnected.');
};

inspectSourceDistrictIdentity().catch(async (error) => {
  console.error('Source district identity inspection failed:', error);

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  process.exit(1);
});
