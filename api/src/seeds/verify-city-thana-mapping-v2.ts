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
/*                       Known Source District Mapping                        */
/* -------------------------------------------------------------------------- */
/*
 * This mapping is based on the previously verified 64 source district groups.
 *
 * IMPORTANT:
 * - This is verification-only.
 * - Nothing is written to MongoDB.
 * - Source district IDs are NOT treated as MongoDB district IDs.
 */

const SOURCE_DISTRICT_TO_DISTRICT_CODE: Record<string, string> = {
  '1': 'BD2019',
  '2': 'BD2030',
  '3': 'BD2012',
  '4': 'BD2084',
  '5': 'BD2075',
  '6': 'BD2013',
  '7': 'BD2051',
  '8': 'BD2015',
  '9': 'BD2022',
  '10': 'BD2046',
  '11': 'BD2003',
  '12': 'BD5088',
  '13': 'BD5076',
  '14': 'BD5010',
  '15': 'BD5081',
  '16': 'BD5069',
  '17': 'BD5038',
  '18': 'BD5070',
  '19': 'BD5064',
  '20': 'BD4041',
  '21': 'BD4087',
  '22': 'BD4057',
  '23': 'BD4065',
  '24': 'BD4018',
  '25': 'BD4050',
  '26': 'BD4055',
  '27': 'BD4047',
  '28': 'BD4001',
  '29': 'BD4044',
  '30': 'BD1042',
  '31': 'BD1078',
  '32': 'BD1079',
  '33': 'BD1006',
  '34': 'BD1009',
  '35': 'BD1004',
  '36': 'BD6091',
  '37': 'BD6058',
  '38': 'BD6036',
  '39': 'BD6090',
  '40': 'BD3068',
  '41': 'BD3033',
  '42': 'BD3086',
  '43': 'BD3067',
  '44': 'BD3093',
  '45': 'BD3048',
  '46': 'BD3056',
  '47': 'BD3026',
  '48': 'BD3026',
  '49': 'BD3082',
  '50': 'BD3054',
  '51': 'BD3035',
  '52': 'BD3029',
  '53': 'BD5577',
  '54': 'BD5527',
  '55': 'BD5552',
  '56': 'BD5573',
  '57': 'BD5532',
  '58': 'BD5594',
  '59': 'BD5585',
  '60': 'BD5549',
  '61': 'BD4589',
  '62': 'BD4561',
  '63': 'BD4539',
  '64': 'BD4572',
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
/*                         Build Thana Name Map                               */
/* -------------------------------------------------------------------------- */

const buildThanaMap = (thanas: ThanaDocument[]) => {
  const map = new Map<string, ThanaDocument[]>();

  for (const thana of thanas) {
    const normalized = normalizeName(thana.name);

    if (!normalized) {
      continue;
    }

    const existing = map.get(normalized) ?? [];

    existing.push(thana);

    map.set(normalized, existing);
  }

  return map;
};

/* -------------------------------------------------------------------------- */
/*                         District Lookup                                    */
/* -------------------------------------------------------------------------- */

const buildDistrictMap = (districts: DistrictDocument[]) => {
  const map = new Map<string, DistrictDocument>();

  for (const district of districts) {
    map.set(district.code, district);
  }

  return map;
};

/* -------------------------------------------------------------------------- */
/*                       Verify City → Thana                                  */
/* -------------------------------------------------------------------------- */

const verifyCityThanaMapping = async () => {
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
    .lean()) as ThanaDocument[];

  const districtMap = buildDistrictMap(districts);

  console.log(`Total source records : ${sourceRecords.length}`);

  console.log(`Active districts     : ${districts.length}`);

  console.log(`Active Niirola thanas: ${thanas.length}`);

  const cityRecords = sourceRecords.filter(isCityRecord);

  console.log(`Source city records  : ${cityRecords.length}`);

  console.log('\n========================================');
  console.log('DISTRICT-CONSTRAINED CITY → THANA');
  console.log('VERIFICATION');
  console.log('========================================\n');

  let totalMatched = 0;
  let totalUnmatched = 0;
  let totalAmbiguous = 0;
  let totalUnknownDistrict = 0;

  const unmatchedRecords: {
    sourceDistrictId: string;
    sourceId: string;
    name: string;
    normalized: string;
    districtName: string;
  }[] = [];

  const ambiguousRecords: {
    sourceDistrictId: string;
    sourceId: string;
    name: string;
    districtName: string;
    candidates: string[];
  }[] = [];

  const districtGroups = new Map<string, SourceRecord[]>();

  for (const record of cityRecords) {
    const sourceDistrictId = String(record.district_id).trim();

    const existing = districtGroups.get(sourceDistrictId) ?? [];

    existing.push(record);

    districtGroups.set(sourceDistrictId, existing);
  }

  /* ---------------------------------------------------------------------- */
  /*                     Process Source District Groups                     */
  /* ---------------------------------------------------------------------- */

  for (const [sourceDistrictId, records] of districtGroups) {
    const districtCode = SOURCE_DISTRICT_TO_DISTRICT_CODE[sourceDistrictId];

    const district = districtCode ? districtMap.get(districtCode) : undefined;

    console.log(`sourceDistrictId: ${sourceDistrictId}`);

    console.log(
      `mapped district : ${district ? `${district.name} (${district.code})` : 'UNKNOWN'}`,
    );

    console.log(`cityRecords     : ${records.length}`);

    if (!district) {
      totalUnknownDistrict += records.length;

      console.log('\n  ❌ DISTRICT MAPPING NOT FOUND');

      console.log('  These records cannot be safely matched.');

      console.log('\n----------------------------------------\n');

      continue;
    }

    /* -------------------------------------------------------------------- */
    /*                Only THANA from this district                         */
    /* -------------------------------------------------------------------- */

    const districtThanas = thanas.filter(
      (thana) => thana.district.toString() === district._id.toString(),
    );

    const districtThanaMap = buildThanaMap(districtThanas);

    console.log(`active district thanas: ${districtThanas.length}`);

    console.log('\ncity records:');

    let matched = 0;
    let unmatched = 0;
    let ambiguous = 0;

    for (const record of records) {
      const normalized = normalizeName(record.name);

      const candidates = districtThanaMap.get(normalized) ?? [];

      /* ------------------------------------------------------------------ */
      /*                            Exact Match                              */
      /* ------------------------------------------------------------------ */

      if (candidates.length === 1) {
        matched += 1;
        totalMatched += 1;

        console.log(`  ✅ ${record.name}`);

        console.log(`     source id : ${record.id}`);

        console.log(`     matched   : ${candidates[0].name}`);

        continue;
      }

      /* ------------------------------------------------------------------ */
      /*                           Ambiguous Match                            */
      /* ------------------------------------------------------------------ */

      if (candidates.length > 1) {
        ambiguous += 1;
        totalAmbiguous += 1;

        const candidateNames = candidates.map((candidate) => candidate.name);

        console.log(`  ⚠️ ${record.name}`);

        console.log(`     source id : ${record.id}`);

        console.log(`     normalized: ${normalized}`);

        console.log(`     candidates: ${candidateNames.join(', ')}`);

        ambiguousRecords.push({
          sourceDistrictId,
          sourceId: String(record.id),
          name: record.name,
          districtName: district.name,
          candidates: candidateNames,
        });

        continue;
      }

      /* ------------------------------------------------------------------ */
      /*                            No Match                                  */
      /* ------------------------------------------------------------------ */

      unmatched += 1;
      totalUnmatched += 1;

      console.log(`  ❌ ${record.name}`);

      console.log(`     source id : ${record.id}`);

      console.log(`     normalized: ${normalized}`);

      unmatchedRecords.push({
        sourceDistrictId,
        sourceId: String(record.id),
        name: record.name,
        normalized,
        districtName: district.name,
      });
    }

    console.log('\nsummary:');

    console.log(`  matched   : ${matched}`);

    console.log(`  unmatched : ${unmatched}`);

    console.log(`  ambiguous : ${ambiguous}`);

    console.log('\n----------------------------------------\n');
  }

  /* ---------------------------------------------------------------------- */
  /*                           Final Summary                                */
  /* ---------------------------------------------------------------------- */

  console.log('\n========================================');
  console.log('FINAL SUMMARY');
  console.log('========================================\n');

  console.log(`Matched          : ${totalMatched}`);

  console.log(`Unmatched        : ${totalUnmatched}`);

  console.log(`Ambiguous        : ${totalAmbiguous}`);

  console.log(`Unknown district : ${totalUnknownDistrict}`);

  /* ---------------------------------------------------------------------- */
  /*                         Unmatched Records                              */
  /* ---------------------------------------------------------------------- */

  console.log('\n========================================');
  console.log('UNMATCHED CITY RECORDS');
  console.log('========================================\n');

  if (unmatchedRecords.length === 0) {
    console.log('None');
  } else {
    for (const record of unmatchedRecords) {
      console.log(`${record.districtName} | ${record.name}`);

      console.log(`  sourceDistrictId: ${record.sourceDistrictId}`);

      console.log(`  sourceId        : ${record.sourceId}`);

      console.log(`  normalized      : ${record.normalized}`);

      console.log('');
    }
  }

  /* ---------------------------------------------------------------------- */
  /*                        Ambiguous Records                               */
  /* ---------------------------------------------------------------------- */

  console.log('\n========================================');
  console.log('AMBIGUOUS CITY RECORDS');
  console.log('========================================\n');

  if (ambiguousRecords.length === 0) {
    console.log('None');
  } else {
    for (const record of ambiguousRecords) {
      console.log(`${record.districtName} | ${record.name}`);

      console.log(`  sourceDistrictId: ${record.sourceDistrictId}`);

      console.log(`  sourceId        : ${record.sourceId}`);

      console.log(`  candidates      : ${record.candidates.join(', ')}`);

      console.log('');
    }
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

    console.log('\nVerification completed successfully.');
  } catch (error) {
    console.error('\nVerification failed.');

    console.error(error);
  } finally {
    await mongoose.disconnect();

    console.log('Disconnected.');
  }
};

void main();
