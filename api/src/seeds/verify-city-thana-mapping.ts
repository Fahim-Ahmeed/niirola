import 'dotenv/config';

import mongoose from 'mongoose';

import { District, Upazila } from '../models';

/* -------------------------------------------------------------------------- */
/*                              Configuration                                 */
/* -------------------------------------------------------------------------- */

const SOURCE_URL =
  'https://raw.githubusercontent.com/imran110219/geo-vault/refs/heads/main/data/countries/bd/formats/upazilas/upazilas.json';

/* -------------------------------------------------------------------------- */
/*                                Types                                       */
/* -------------------------------------------------------------------------- */

interface SourceRecord {
  id: string | number;
  district_id: string | number;
  name: string;
  is_city: boolean | string;
}

interface SourceTable {
  type?: string;
  name?: string;
  data?: SourceRecord[];
}

interface NiirolaThana {
  _id: mongoose.Types.ObjectId;
  district: mongoose.Types.ObjectId;
  name: string;
}

/* -------------------------------------------------------------------------- */
/*                              Helpers                                       */
/* -------------------------------------------------------------------------- */

const normalizeName = (value: string) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\bthana\b/g, '')
    .replace(/\bmodel\b/g, '')
    .replace(/\bpolice\b/g, '')
    .replace(/\bupazila\b/g, '')
    .replace(/\bsadar\b/g, '')
    .replace(/\bdhaka\b/g, '')
    .replace(/\bdhaka city\b/g, '')
    .replace(/\bchittagong\b/g, '')
    .replace(/\bchattogram\b/g, '')
    .replace(/\bsylhet\b/g, '')
    .replace(/\brangpur\b/g, '')
    .replace(/\bkhulna\b/g, '')
    .replace(/\bbarishal\b/g, '')
    .replace(/\bgazipur\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const isCityRecord = (record: SourceRecord) => {
  return record.is_city === true || String(record.is_city).toLowerCase() === 'true';
};

/* -------------------------------------------------------------------------- */
/*                          Source Data Loading                               */
/* -------------------------------------------------------------------------- */

const getSourceRecords = async (): Promise<SourceRecord[]> => {
  const response = await fetch(SOURCE_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch source: ${response.status} ${response.statusText}`);
  }

  const source = (await response.json()) as SourceTable[];

  if (!Array.isArray(source)) {
    throw new Error('Unexpected source format');
  }

  const table = source.find(
    (item) => item?.type === 'table' && item?.name === 'upazilas' && Array.isArray(item?.data),
  );

  if (!table?.data) {
    throw new Error('Upazilas table not found in source');
  }

  return table.data;
};

/* -------------------------------------------------------------------------- */
/*                         Verification Logic                                 */
/* -------------------------------------------------------------------------- */

const verifyCityThanaMapping = async () => {
  const sourceRecords = await getSourceRecords();

  console.log(`Total source records: ${sourceRecords.length}`);

  /* ---------------------------------------------------------------------- */
  /*                        Load Niirola Districts                          */
  /* ---------------------------------------------------------------------- */

  const districts = await District.find({
    isActive: true,
  })
    .select('_id name code')
    .lean();

  /* ---------------------------------------------------------------------- */
  /*                          Load Niirola Thanas                            */
  /* ---------------------------------------------------------------------- */

  const thanas = (await Upazila.find({
    isActive: true,
    type: 'THANA',
  })
    .select('_id district name')
    .lean()) as NiirolaThana[];

  console.log(`Active Niirola thanas: ${thanas.length}`);

  /* ---------------------------------------------------------------------- */
  /*                        Build Thana Name Map                             */
  /* ---------------------------------------------------------------------- */

  const thanaMap = new Map<string, NiirolaThana[]>();

  for (const thana of thanas) {
    const normalized = normalizeName(thana.name);

    if (!normalized) {
      continue;
    }

    const existing = thanaMap.get(normalized) ?? [];

    existing.push(thana);

    thanaMap.set(normalized, existing);
  }

  /* ---------------------------------------------------------------------- */
  /*                    Group Source City Records                           */
  /* ---------------------------------------------------------------------- */

  const cityRecords = sourceRecords.filter(isCityRecord);

  const cityGroups = new Map<string, SourceRecord[]>();

  for (const record of cityRecords) {
    const sourceDistrictId = String(record.district_id).trim();

    const group = cityGroups.get(sourceDistrictId) ?? [];

    group.push(record);

    cityGroups.set(sourceDistrictId, group);
  }

  console.log(`Source city records: ${cityRecords.length}`);

  console.log(`Source city district groups: ${cityGroups.size}`);

  console.log('\n========================================');
  console.log('CITY → THANA VERIFICATION');
  console.log('========================================\n');

  /* ---------------------------------------------------------------------- */
  /*                         Verify Each Group                               */
  /* ---------------------------------------------------------------------- */

  for (const [sourceDistrictId, records] of cityGroups) {
    console.log(`sourceDistrictId: ${sourceDistrictId}`);

    console.log(`cityRecords     : ${records.length}`);

    let matched = 0;
    let unmatched = 0;
    let ambiguous = 0;

    console.log('\ncity records:');

    for (const record of records) {
      const normalized = normalizeName(record.name);

      const candidates = thanaMap.get(normalized) ?? [];

      if (candidates.length === 0) {
        unmatched += 1;

        console.log(`  ❌ ${record.name}`);

        console.log(`     source id : ${record.id}`);

        console.log(`     normalized: ${normalized}`);

        continue;
      }

      if (candidates.length > 1) {
        ambiguous += 1;

        console.log(`  ⚠️ ${record.name}`);

        console.log(`     source id : ${record.id}`);

        console.log(`     normalized: ${normalized}`);

        console.log('     candidates:');

        for (const candidate of candidates) {
          const district = districts.find(
            (item) => item._id.toString() === candidate.district.toString(),
          );

          console.log(
            `       - ${candidate.name} → ${
              district?.name ?? 'UNKNOWN DISTRICT'
            } (${district?.code ?? 'UNKNOWN'})`,
          );
        }

        continue;
      }

      matched += 1;

      const thana = candidates[0];

      const district = districts.find((item) => item._id.toString() === thana.district.toString());

      console.log(`  ✅ ${record.name}`);

      console.log(`     source id : ${record.id}`);

      console.log(`     matched   : ${thana.name}`);

      console.log(
        `     district  : ${district?.name ?? 'UNKNOWN DISTRICT'} (${district?.code ?? 'UNKNOWN'})`,
      );
    }

    console.log('\nsummary:');

    console.log(`  matched   : ${matched}`);

    console.log(`  unmatched : ${unmatched}`);

    console.log(`  ambiguous : ${ambiguous}`);

    console.log('\n----------------------------------------\n');
  }

  /* ---------------------------------------------------------------------- */
  /*                    District-Level Summary                              */
  /* ---------------------------------------------------------------------- */

  console.log('\n========================================');
  console.log('CITY DISTRICT SUMMARY');
  console.log('========================================\n');

  const districtSummary = new Map<
    string,
    {
      districtName: string;
      districtCode: string;
      sourceDistrictIds: Set<string>;
      cityRecords: number;
      matched: number;
      unmatched: number;
      ambiguous: number;
    }
  >();

  for (const [sourceDistrictId, records] of cityGroups) {
    for (const record of records) {
      const normalized = normalizeName(record.name);

      const candidates = thanaMap.get(normalized) ?? [];

      if (candidates.length === 0) {
        continue;
      }

      const uniqueDistricts = new Set(candidates.map((candidate) => candidate.district.toString()));

      if (uniqueDistricts.size !== 1) {
        continue;
      }

      const districtId = [...uniqueDistricts][0];

      const district = districts.find((item) => item._id.toString() === districtId);

      if (!district) {
        continue;
      }

      const existing = districtSummary.get(districtId);

      if (existing) {
        existing.sourceDistrictIds.add(sourceDistrictId);
        existing.cityRecords += 1;

        if (candidates.length === 1) {
          existing.matched += 1;
        } else {
          existing.ambiguous += 1;
        }

        continue;
      }

      districtSummary.set(districtId, {
        districtName: district.name,
        districtCode: district.code,
        sourceDistrictIds: new Set([sourceDistrictId]),
        cityRecords: 1,
        matched: candidates.length === 1 ? 1 : 0,
        unmatched: 0,
        ambiguous: candidates.length > 1 ? 1 : 0,
      });
    }
  }

  for (const summary of districtSummary.values()) {
    console.log(`${summary.districtName} (${summary.districtCode})`);

    console.log(`  sourceDistrictIds : ${[...summary.sourceDistrictIds].join(', ')}`);

    console.log(`  cityRecords       : ${summary.cityRecords}`);

    console.log(`  matched           : ${summary.matched}`);

    console.log(`  ambiguous         : ${summary.ambiguous}`);

    console.log('');
  }
};

/* -------------------------------------------------------------------------- */
/*                                  Main                                      */
/* -------------------------------------------------------------------------- */

const main = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);

    console.log('Connected to MongoDB.\n');

    await verifyCityThanaMapping();

    console.log('Verification completed successfully.');
  } catch (error) {
    console.error('\nVerification failed.');

    console.error(error);
  } finally {
    await mongoose.disconnect();

    console.log('Disconnected.');
  }
};

void main();
