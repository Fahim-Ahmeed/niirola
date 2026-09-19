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

interface LocationDocument {
  _id: mongoose.Types.ObjectId;
  district: mongoose.Types.ObjectId;
  name: string;
  type: 'UPAZILA' | 'THANA';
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
/*                    Verified Known Alias Mapping                            */
/* -------------------------------------------------------------------------- */

const KNOWN_ALIASES: Record<string, string> = {
  'BD2015|Bayezid Bostami': 'Bayazid Bostami',

  'BD2015|Chittagong Kotwali': 'Kotwali Ctg',

  'BD2015|Epz': 'EPZ Ctg',

  'BD4047|Aranghata': 'Arongghata',

  'BD6091|Shah Poran': 'Shah Paran',

  'BD3026|New Market': 'Newmarket',

  'BD3026|Shahbagh': 'Shahbag',
};

/* -------------------------------------------------------------------------- */
/*                    Officially Verified City THANA Mapping                 */
/* -------------------------------------------------------------------------- */

/**
 * These records have already been independently verified as
 * legitimate police-station / thana identities.
 *
 * IMPORTANT:
 * This mapping does NOT mean the THANA is currently missing.
 *
 * The database may already contain the canonical THANA because
 * city-thana.seed.ts has reconciled it.
 *
 * The verifier must therefore check the database before reporting
 * CREATE THANA.
 */
const VERIFIED_CITY_THANAS: Record<string, string> = {
  'BD3026|Bangshal': 'Bangshal',

  'BD3026|Biman Bandar': 'Bimanbandar',

  'BD3026|Darus Salam': 'Darus-Salam',

  'BD3026|Gendaria': 'Gandaria',

  'BD3026|Kalabagan': 'Kalabagan',

  'BD3026|Paltan': 'Paltan',

  'BD3026|Vashantek': 'Bhashantek',

  'BD2015|Karnaphuli': 'Karnaphuli',

  'BD2015|Sadarghat': 'Sadarghat',
};

/* -------------------------------------------------------------------------- */
/*                              Helpers                                       */
/* -------------------------------------------------------------------------- */

/**
 * Normalizes names for source/database reconciliation.
 *
 * This intentionally mirrors the normalization strategy used by
 * the THANA reconciliation scripts:
 *
 * - lowercase
 * - trim
 * - punctuation normalization
 * - remove generic administrative words
 * - remove city-name prefixes/suffixes
 * - collapse whitespace
 */
const normalizeName = (value: string) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[.-]/g, ' ')
    .replace(/\bthana\b/g, '')
    .replace(/\bmodel\b/g, '')
    .replace(/\bpolice\b/g, '')
    .replace(/\barea\b/g, '')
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

/**
 * Additional explicit source aliases used by the verified
 * Dhaka city THANA reconciliation.
 *
 * These are intentionally explicit rather than broad fuzzy matching.
 */
const VERIFIED_SOURCE_ALIASES: Record<string, string> = {
  'biman bandar': 'bimanbandar',
  bimanbondor: 'bimanbandar',
  bimanbandar: 'bimanbandar',

  'darus salam': 'darus salam',
  'darus-salam': 'darus salam',

  gendaria: 'gandaria',
  gandaria: 'gandaria',

  vashantek: 'bhashantek',
  bhashantek: 'bhashantek',
  bsahantek: 'bhashantek',

  bangshal: 'bangshal',
  kalabagan: 'kalabagan',

  paltan: 'paltan',
  'paltan model': 'paltan',

  karnaphuli: 'karnaphuli',
  sadarghat: 'sadarghat',
};

const normalizeVerifiedThanaName = (value: string) => {
  const normalized = normalizeName(value);

  return VERIFIED_SOURCE_ALIASES[normalized] ?? normalized;
};

const isCityRecord = (record: SourceRecord) => {
  return record.is_city === true || String(record.is_city).toLowerCase() === 'true';
};

/**
 * Finds an existing THANA using the canonical reconciliation name.
 */
const findExistingThana = (
  districtThanas: LocationDocument[],
  sourceName: string,
  canonicalName: string,
) => {
  const sourceKey = normalizeVerifiedThanaName(sourceName);
  const canonicalKey = normalizeVerifiedThanaName(canonicalName);

  const matches = districtThanas.filter((thana) => {
    const thanaKey = normalizeVerifiedThanaName(thana.name);

    return thanaKey === sourceKey || thanaKey === canonicalKey;
  });

  if (matches.length > 1) {
    throw new Error(
      [
        `Multiple THANA records match source "${sourceName}".`,
        `Canonical name: "${canonicalName}".`,
        `Matches: ${matches.map((match) => `${match.name} (${match._id})`).join(', ')}`,
      ].join(' '),
    );
  }

  return matches[0];
};

/**
 * Finds an existing UPAZILA with the same normalized identity.
 *
 * This protects the verifier from treating a UPAZILA as a THANA.
 */
const findExistingUpazila = (
  districtLocations: LocationDocument[],
  sourceName: string,
  canonicalName: string,
) => {
  const sourceKey = normalizeVerifiedThanaName(sourceName);
  const canonicalKey = normalizeVerifiedThanaName(canonicalName);

  return districtLocations.find((location) => {
    if (location.type !== 'UPAZILA') {
      return false;
    }

    const locationKey = normalizeVerifiedThanaName(location.name);

    return locationKey === sourceKey || locationKey === canonicalKey;
  });
};

/* -------------------------------------------------------------------------- */
/*                         Source Loading                                     */
/* -------------------------------------------------------------------------- */

const getSourceRecords = async () => {
  const response = await fetch(SOURCE_URL);

  if (!response.ok) {
    throw new Error(`Source request failed: ${response.status}`);
  }

  const source = (await response.json()) as SourceTable[];

  const table = source.find(
    (item) => item?.type === 'table' && item?.name === 'upazilas' && Array.isArray(item?.data),
  );

  if (!table?.data) {
    throw new Error('Upazilas source table not found');
  }

  return table.data;
};

/* -------------------------------------------------------------------------- */
/*                              Main Audit                                    */
/* -------------------------------------------------------------------------- */

const verifyMissingCityThanas = async () => {
  const sourceRecords = await getSourceRecords();

  const districts = (await District.find({
    isActive: true,
  })
    .select('_id name code')
    .lean()) as DistrictDocument[];

  const locations = (await Upazila.find({
    isActive: true,
  })
    .select('_id district name type code')
    .sort({ name: 1 })
    .lean()) as LocationDocument[];

  const districtByCode = new Map(districts.map((district) => [district.code, district]));

  const cityRecords = sourceRecords.filter(isCityRecord);

  const thanas = locations.filter((location) => location.type === 'THANA');

  console.log(`Total source records : ${sourceRecords.length}`);
  console.log(`Source city records  : ${cityRecords.length}`);
  console.log(`Active districts     : ${districts.length}`);
  console.log(`Active Niirola thanas: ${thanas.length}`);

  console.log('\n========================================');
  console.log('VERIFIED CITY THANA RECONCILIATION');
  console.log('========================================\n');

  const seen = new Set<string>();

  /* -------------------------------------------------------------------- */
  /*                           Known aliases                               */
  /* -------------------------------------------------------------------- */

  console.log('SAFE ALIASES');
  console.log('----------------------------------------');

  for (const [key, canonicalName] of Object.entries(KNOWN_ALIASES)) {
    const [districtCode, sourceName] = key.split('|');

    console.log(`  ${districtCode} | ${sourceName}`);
    console.log(`      -> ${canonicalName}`);

    seen.add(`${districtCode}|${sourceName}`);
  }

  /* -------------------------------------------------------------------- */
  /*                    Verified city THANA reconciliation                 */
  /* -------------------------------------------------------------------- */

  console.log('\nVERIFIED CITY THANA STATUS');
  console.log('----------------------------------------');

  let verifiedExisting = 0;
  let verifiedMissing = 0;
  let verifiedUpazilaConflict = 0;

  for (const [key, canonicalName] of Object.entries(VERIFIED_CITY_THANAS)) {
    const [districtCode, sourceName] = key.split('|');

    const district = districtByCode.get(districtCode);

    if (!district) {
      console.log(`  ${districtCode} | UNKNOWN | ${sourceName}`);
      console.log(`      -> DISTRICT NOT FOUND: ${canonicalName}`);

      verifiedMissing += 1;
      continue;
    }

    const districtLocations = locations.filter(
      (location) => location.district.toString() === district._id.toString(),
    );

    const existingThana = findExistingThana(districtLocations, sourceName, canonicalName);

    if (existingThana) {
      console.log(`  ${districtCode} | ${district.name} | ${sourceName}`);

      console.log(`      -> EXISTS: ${existingThana.name}`);

      verifiedExisting += 1;
      seen.add(`${districtCode}|${sourceName}`);

      continue;
    }

    const existingUpazila = findExistingUpazila(districtLocations, sourceName, canonicalName);

    console.log(`  ${districtCode} | ${district.name} | ${sourceName}`);

    if (existingUpazila) {
      console.log(`      -> SKIP: UPAZILA CONFLICT: ${existingUpazila.name}`);

      verifiedUpazilaConflict += 1;
      seen.add(`${districtCode}|${sourceName}`);

      continue;
    }

    console.log(`      -> CREATE THANA: ${canonicalName}`);

    verifiedMissing += 1;
    seen.add(`${districtCode}|${sourceName}`);
  }

  /* -------------------------------------------------------------------- */
  /*                       Remaining records                               */
  /* -------------------------------------------------------------------- */

  console.log('\nUNVERIFIED / NEEDS SOURCE REVIEW');
  console.log('----------------------------------------');

  let remaining = 0;

  for (const [sourceDistrictId, districtCode] of Object.entries(SOURCE_DISTRICT_TO_DISTRICT_CODE)) {
    const district = districtByCode.get(districtCode);

    if (!district) {
      continue;
    }

    const records = cityRecords.filter((record) => String(record.district_id) === sourceDistrictId);

    const districtLocations = locations.filter(
      (location) => location.district.toString() === district._id.toString(),
    );

    for (const record of records) {
      const key = `${districtCode}|${record.name}`;

      if (seen.has(key)) {
        continue;
      }

      const exact = districtLocations.find(
        (location) =>
          location.type === 'THANA' && normalizeName(location.name) === normalizeName(record.name),
      );

      if (exact) {
        continue;
      }

      const verifiedAlias = KNOWN_ALIASES[key];

      if (verifiedAlias) {
        continue;
      }

      remaining += 1;

      console.log(`  ${district.name} (${district.code})`);
      console.log(`      source: ${record.name}`);
      console.log(`      sourceId: ${record.id}`);
    }
  }

  /* -------------------------------------------------------------------- */
  /*                              Summary                                  */
  /* -------------------------------------------------------------------- */

  console.log('\n========================================');
  console.log('SUMMARY');
  console.log('========================================');

  console.log(`Known aliases                  : ${Object.keys(KNOWN_ALIASES).length}`);

  console.log(`Verified city THANAs existing  : ${verifiedExisting}`);

  console.log(`Verified city THANAs missing   : ${verifiedMissing}`);

  console.log(`UPAZILA conflicts               : ${verifiedUpazilaConflict}`);

  console.log(`Still requiring review          : ${remaining}`);

  console.log('\nNo database changes were made.');
};

/* -------------------------------------------------------------------------- */
/*                                  Main                                      */
/* -------------------------------------------------------------------------- */

const main = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not configured.');
    }

    await mongoose.connect(mongoUri);

    console.log('Connected to MongoDB.\n');

    await verifyMissingCityThanas();

    console.log('\nVerification completed successfully.');
  } catch (error) {
    console.error('\nVerification failed.');
    console.error(error);

    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    console.log('Disconnected.');
  }
};

void main();
