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

interface DistrictDocument {
  _id: mongoose.Types.ObjectId;
  name: string;
  code: string;
}

interface ThanaDocument {
  _id: mongoose.Types.ObjectId;
  district: mongoose.Types.ObjectId;
  name: string;
  code?: string;
}

/* -------------------------------------------------------------------------- */
/*                       Verified Source District Mapping                     */
/* -------------------------------------------------------------------------- */

const SOURCE_DISTRICT_TO_DISTRICT_CODE: Record<string, string> = {
  '8': 'BD2015',
  '15': 'BD5081',
  '27': 'BD4047',
  '33': 'BD1006',
  '36': 'BD6091',
  '41': 'BD3033',
  '47': 'BD3026',
  '48': 'BD3026',
  '59': 'BD5585',
};

/* -------------------------------------------------------------------------- */
/*                              Helpers                                       */
/* -------------------------------------------------------------------------- */

const normalizeName = (value: string) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\bthana\b/g, '')
    .replace(/\bmodel\b/g, '')
    .replace(/\bpolice\b/g, '')
    .replace(/\bdhaka\b/g, '')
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
/*                         Source Data Loading                                */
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
/*                       Build Name Index                                     */
/* -------------------------------------------------------------------------- */

const buildNameIndex = (thanas: ThanaDocument[]) => {
  const index = new Map<string, ThanaDocument[]>();

  for (const thana of thanas) {
    const normalized = normalizeName(thana.name);

    if (!normalized) {
      continue;
    }

    const existing = index.get(normalized) ?? [];

    existing.push(thana);

    index.set(normalized, existing);
  }

  return index;
};

/* -------------------------------------------------------------------------- */
/*                              Main Audit                                    */
/* -------------------------------------------------------------------------- */

const auditCityThanaGaps = async () => {
  const sourceRecords = await getSourceRecords();

  const districts = (await District.find({
    isActive: true,
  })
    .select('_id name code')
    .lean()) as DistrictDocument[];

  const thanas = (await Upazila.find({
    isActive: true,
    type: 'THANA',
  })
    .select('_id district name code')
    .sort({ name: 1 })
    .lean()) as ThanaDocument[];

  const districtByCode = new Map(districts.map((district) => [district.code, district]));

  const cityRecords = sourceRecords.filter(isCityRecord);

  console.log(`Total source records : ${sourceRecords.length}`);
  console.log(`Source city records  : ${cityRecords.length}`);
  console.log(`Active districts     : ${districts.length}`);
  console.log(`Active Niirola thanas: ${thanas.length}`);

  console.log('\n========================================');
  console.log('CITY / THANA GAP AUDIT');
  console.log('========================================\n');

  const cityGroups = new Map<string, SourceRecord[]>();

  for (const record of cityRecords) {
    const sourceDistrictId = String(record.district_id).trim();

    const group = cityGroups.get(sourceDistrictId) ?? [];

    group.push(record);

    cityGroups.set(sourceDistrictId, group);
  }

  /* ---------------------------------------------------------------------- */
  /*                         Audit Each District                            */
  /* ---------------------------------------------------------------------- */

  for (const [sourceDistrictId, records] of cityGroups) {
    const districtCode = SOURCE_DISTRICT_TO_DISTRICT_CODE[sourceDistrictId];

    const district = districtCode ? districtByCode.get(districtCode) : undefined;

    console.log(`sourceDistrictId: ${sourceDistrictId}`);

    console.log(
      `district        : ${district ? `${district.name} (${district.code})` : 'UNKNOWN'}`,
    );

    if (!district) {
      console.log('❌ District mapping not found.\n');

      continue;
    }

    const districtThanas = thanas.filter(
      (thana) => thana.district.toString() === district._id.toString(),
    );

    const thanaIndex = buildNameIndex(districtThanas);

    console.log(`existing THANA   : ${districtThanas.length}`);

    /* -------------------------------------------------------------------- */
    /*                      Existing THANA List                             */
    /* -------------------------------------------------------------------- */

    console.log('\nExisting THANA:');

    for (const thana of districtThanas) {
      console.log(`  - ${thana.name}${thana.code ? ` [${thana.code}]` : ''}`);
    }

    /* -------------------------------------------------------------------- */
    /*                       Source City List                               */
    /* -------------------------------------------------------------------- */

    console.log('\nSource city records:');

    for (const record of records) {
      const normalized = normalizeName(record.name);

      const candidates = thanaIndex.get(normalized) ?? [];

      if (candidates.length === 1) {
        console.log(`  ✅ ${record.name} → ${candidates[0].name}`);

        continue;
      }

      if (candidates.length > 1) {
        console.log(`  ⚠️ ${record.name} → MULTIPLE EXISTING`);

        console.log(`     ${candidates.map((candidate) => candidate.name).join(', ')}`);

        continue;
      }

      console.log(`  ❌ ${record.name} → NO EXISTING MATCH`);
    }

    /* -------------------------------------------------------------------- */
    /*                        Gap List                                       */
    /* -------------------------------------------------------------------- */

    const gaps = records.filter((record) => {
      const normalized = normalizeName(record.name);

      return (thanaIndex.get(normalized) ?? []).length === 0;
    });

    console.log('\nGAPS:');

    if (gaps.length === 0) {
      console.log('  None');
    } else {
      for (const record of gaps) {
        console.log(`  - ${record.name} [source id: ${record.id}]`);
      }
    }

    console.log('\n----------------------------------------\n');
  }

  /* ---------------------------------------------------------------------- */
  /*                       Final Gap Summary                                */
  /* ---------------------------------------------------------------------- */

  console.log('\n========================================');
  console.log('FINAL GAP SUMMARY');
  console.log('========================================\n');

  let totalGaps = 0;

  for (const [sourceDistrictId, records] of cityGroups) {
    const districtCode = SOURCE_DISTRICT_TO_DISTRICT_CODE[sourceDistrictId];

    const district = districtCode ? districtByCode.get(districtCode) : undefined;

    if (!district) {
      continue;
    }

    const districtThanas = thanas.filter(
      (thana) => thana.district.toString() === district._id.toString(),
    );

    const thanaIndex = buildNameIndex(districtThanas);

    const gaps = records.filter((record) => {
      const normalized = normalizeName(record.name);

      return (thanaIndex.get(normalized) ?? []).length === 0;
    });

    if (gaps.length === 0) {
      continue;
    }

    totalGaps += gaps.length;

    console.log(`${district.name} (${district.code})`);

    console.log(`  gaps: ${gaps.length}`);

    for (const gap of gaps) {
      console.log(`  - ${gap.name} [source id: ${gap.id}]`);
    }

    console.log('');
  }

  console.log(`Total city THANA gaps: ${totalGaps}`);
};

/* -------------------------------------------------------------------------- */
/*                                  Main                                      */
/* -------------------------------------------------------------------------- */

const main = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);

    console.log('Connected to MongoDB.\n');

    await auditCityThanaGaps();

    console.log('\nAudit completed successfully.');
  } catch (error) {
    console.error('\nAudit failed.');

    console.error(error);
  } finally {
    await mongoose.disconnect();

    console.log('Disconnected.');
  }
};

void main();
