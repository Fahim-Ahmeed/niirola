import 'dotenv/config';

import mongoose from 'mongoose';

import { Upazila } from '../models';

const URBAN_SOURCE_URL =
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
    .replace(/\s+/g, ' ')
    .replace(/\bthana\b/g, '')
    .replace(/\bmodel\b/g, '')
    .trim();

const inspectCityThanaMatches = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  console.log('Fetching urban location source...');

  const response = await fetch(URBAN_SOURCE_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch source: ${response.status} ${response.statusText}`);
  }

  const source = (await response.json()) as PhpMyAdminTable[];

  const table = source.find((item) => item && typeof item === 'object' && Array.isArray(item.data));

  const records = table?.data ?? [];

  const cityRecords = records.filter(
    (record) =>
      record.is_city === true ||
      record.is_city === 'true' ||
      record.is_city === 1 ||
      record.is_city === '1',
  );

  console.log('');
  console.log('Connecting to MongoDB...');

  await mongoose.connect(mongoUri);

  console.log('Connected.');

  const thanas = await Upazila.find({
    type: 'THANA',
    isActive: true,
  })
    .select({
      _id: 1,
      district: 1,
      name: 1,
      code: 1,
    })
    .lean();

  const thanaMap = new Map<string, typeof thanas>();

  for (const thana of thanas) {
    const key = normalizeName(thana.name);

    const existing = thanaMap.get(key) ?? [];

    existing.push(thana);

    thanaMap.set(key, existing);
  }

  let matched = 0;
  let ambiguous = 0;
  let missing = 0;

  const matchedRecords: SourceRecord[] = [];
  const ambiguousRecords: SourceRecord[] = [];
  const missingRecords: SourceRecord[] = [];

  for (const record of cityRecords) {
    const name = record.name?.trim();

    if (!name) {
      missing += 1;
      missingRecords.push(record);
      continue;
    }

    const matches = thanaMap.get(normalizeName(name));

    if (!matches || matches.length === 0) {
      missing += 1;
      missingRecords.push(record);
      continue;
    }

    if (matches.length > 1) {
      ambiguous += 1;
      ambiguousRecords.push(record);
      continue;
    }

    matched += 1;
    matchedRecords.push(record);
  }

  console.log('');
  console.log('==============================');
  console.log('CITY → THANA MATCH RESULT');
  console.log('==============================');

  console.log(`Source city records : ${cityRecords.length}`);
  console.log(`Active DB thanas    : ${thanas.length}`);
  console.log(`Matched             : ${matched}`);
  console.log(`Ambiguous           : ${ambiguous}`);
  console.log(`Missing             : ${missing}`);

  console.log('');
  console.log('==============================');
  console.log('AMBIGUOUS RECORDS');
  console.log('==============================');

  for (const record of ambiguousRecords) {
    const matches = thanaMap.get(normalizeName(record.name ?? ''));

    console.log(
      JSON.stringify(
        {
          sourceId: record.id,
          districtId: record.district_id,
          name: record.name,
          matches: matches?.map((match) => ({
            id: match._id,
            name: match.name,
            code: match.code,
            district: match.district,
          })),
        },
        null,
        2,
      ),
    );
  }

  console.log('');
  console.log('==============================');
  console.log('MISSING RECORDS');
  console.log('==============================');

  for (const record of missingRecords) {
    console.log(
      JSON.stringify({
        sourceId: record.id,
        districtId: record.district_id,
        name: record.name,
        bnName: record.bn_name,
      }),
    );
  }

  console.log('');
  console.log('==============================');
  console.log('MATCHED SAMPLE');
  console.log('==============================');

  for (const record of matchedRecords.slice(0, 20)) {
    const matches = thanaMap.get(normalizeName(record.name ?? ''));

    console.log(
      JSON.stringify({
        sourceId: record.id,
        districtId: record.district_id,
        name: record.name,
        thana: matches?.[0]?.name,
        thanaCode: matches?.[0]?.code,
      }),
    );
  }

  console.log('');
  console.log('==============================');

  await mongoose.disconnect();

  console.log('');
  console.log('Disconnected.');
};

inspectCityThanaMatches().catch(async (error) => {
  console.error('City/thana inspection failed:', error);

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  process.exit(1);
});
