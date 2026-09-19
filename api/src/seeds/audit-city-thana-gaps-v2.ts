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
    .replace(/\bthana\b/g, '')
    .replace(/\bmodel\b/g, '')
    .replace(/\bpolice\b/g, '')
    .replace(/\barea\b/g, '')
    .replace(/\bindustrial area\b/g, 'industrial')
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

const tokenize = (value: string) => {
  return normalizeName(value).split(' ').filter(Boolean);
};

const isCityRecord = (record: SourceRecord) => {
  return record.is_city === true || String(record.is_city).toLowerCase() === 'true';
};

/* -------------------------------------------------------------------------- */
/*                           String Similarity                                */
/* -------------------------------------------------------------------------- */

const levenshteinDistance = (a: string, b: string): number => {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i += 1) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j += 1) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i += 1) {
    for (let j = 1; j <= a.length; j += 1) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1,
        );
      }
    }
  }

  return matrix[b.length][a.length];
};

const similarity = (sourceName: string, thanaName: string) => {
  const source = normalizeName(sourceName);
  const target = normalizeName(thanaName);

  if (!source || !target) {
    return 0;
  }

  if (source === target) {
    return 1;
  }

  const sourceTokens = tokenize(sourceName);
  const targetTokens = tokenize(thanaName);

  const sourceSet = new Set(sourceTokens);
  const targetSet = new Set(targetTokens);

  const intersection = [...sourceSet].filter((token) => targetSet.has(token));

  const union = new Set([...sourceSet, ...targetSet]);

  const tokenScore = union.size > 0 ? intersection.length / union.size : 0;

  const maxLength = Math.max(source.length, target.length);

  const distance = levenshteinDistance(source, target);

  const levenshteinScore = maxLength > 0 ? 1 - distance / maxLength : 0;

  return Math.max(tokenScore, levenshteinScore);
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

  const table = source.find(
    (item) => item?.type === 'table' && item?.name === 'upazilas' && Array.isArray(item?.data),
  );

  if (!table?.data) {
    throw new Error('Upazilas table not found in source');
  }

  return table.data;
};

/* -------------------------------------------------------------------------- */
/*                       Candidate Classification                             */
/* -------------------------------------------------------------------------- */

const classifyCandidate = (score: number) => {
  if (score >= 0.85) {
    return 'VERY_STRONG';
  }

  if (score >= 0.7) {
    return 'STRONG';
  }

  if (score >= 0.55) {
    return 'POSSIBLE';
  }

  return 'WEAK';
};

/* -------------------------------------------------------------------------- */
/*                              Main Audit                                    */
/* -------------------------------------------------------------------------- */

const audit = async () => {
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
    .sort({
      name: 1,
    })
    .lean()) as ThanaDocument[];

  const districtByCode = new Map(districts.map((district) => [district.code, district]));

  const cityRecords = sourceRecords.filter(isCityRecord);

  console.log(`Total source records : ${sourceRecords.length}`);

  console.log(`Source city records  : ${cityRecords.length}`);

  console.log(`Active districts     : ${districts.length}`);

  console.log(`Active Niirola thanas: ${thanas.length}`);

  console.log('\n========================================');

  console.log('CITY / THANA GAP CLASSIFICATION AUDIT');

  console.log('========================================\n');

  let totalGaps = 0;

  for (const [sourceDistrictId, districtCode] of Object.entries(SOURCE_DISTRICT_TO_DISTRICT_CODE)) {
    const district = districtByCode.get(districtCode);

    if (!district) {
      continue;
    }

    const records = cityRecords.filter((record) => String(record.district_id) === sourceDistrictId);

    if (records.length === 0) {
      continue;
    }

    const districtThanas = thanas.filter(
      (thana) => thana.district.toString() === district._id.toString(),
    );

    console.log(`\n${district.name} (${district.code})`);

    console.log(`Source city records: ${records.length}`);

    for (const record of records) {
      const exactNormalized = normalizeName(record.name);

      const exactMatches = districtThanas.filter(
        (thana) => normalizeName(thana.name) === exactNormalized,
      );

      if (exactMatches.length > 0) {
        continue;
      }

      totalGaps += 1;

      const candidates = districtThanas
        .map((thana) => ({
          thana,
          score: similarity(record.name, thana.name),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      console.log(`\n❌ SOURCE: ${record.name}`);

      console.log(`   source id: ${record.id}`);

      console.log('   candidates:');

      for (const candidate of candidates) {
        console.log(
          `     - ${candidate.thana.name}` +
            ` [${candidate.thana.code ?? 'NO_CODE'}]` +
            ` score=${candidate.score.toFixed(3)}` +
            ` ${classifyCandidate(candidate.score)}`,
        );
      }
    }
  }

  /* ---------------------------------------------------------------------- */
  /*                         Hazaribagh Audit                                */
  /* ---------------------------------------------------------------------- */

  const dhaka = districtByCode.get('BD3026');

  if (dhaka) {
    const hazaribaghRecords = thanas.filter(
      (thana) =>
        thana.district.toString() === dhaka._id.toString() &&
        normalizeName(thana.name).includes('hazaribagh'),
    );

    console.log('\n========================================');

    console.log('HAZARIBAGH DUPLICATE AUDIT');

    console.log('========================================\n');

    if (hazaribaghRecords.length === 0) {
      console.log('No Hazaribagh THANA records found.');
    } else {
      for (const thana of hazaribaghRecords) {
        console.log(`- ${thana.name}`);

        console.log(`  id   : ${thana._id.toString()}`);

        console.log(`  code : ${thana.code ?? 'NO_CODE'}`);
      }
    }
  }

  console.log('\n========================================');

  console.log('FINAL CLASSIFICATION AUDIT SUMMARY');

  console.log('========================================');

  console.log(`Unmatched source city records: ${totalGaps}`);

  console.log('\nNo database changes were made.');
};

/* -------------------------------------------------------------------------- */
/*                                  Main                                      */
/* -------------------------------------------------------------------------- */

const main = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);

    console.log('Connected to MongoDB.\n');

    await audit();

    console.log('\nAudit completed successfully.');
  } catch (error) {
    console.error('\nAudit failed.');

    console.error(error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log('Disconnected.');
  }
};

void main();
