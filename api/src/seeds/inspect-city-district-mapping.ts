import 'dotenv/config';

import mongoose from 'mongoose';

import { District } from '../models';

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

const inspectCityDistrictMapping = async () => {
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

  const districtByCode = new Map(districts.map((district) => [district.code, district]));

  /*
   * The source uses numeric district IDs.
   * We intentionally do not guess their mapping.
   *
   * Instead, inspect the source's complete district_id
   * distribution and compare it against our DB.
   */

  const sourceDistrictIds = new Map<
    string,
    {
      total: number;
      names: string[];
    }
  >();

  for (const record of cityRecords) {
    const districtId = record.district_id ?? 'UNKNOWN';

    const existing = sourceDistrictIds.get(districtId) ?? {
      total: 0,
      names: [],
    };

    existing.total += 1;

    if (record.name) {
      existing.names.push(record.name);
    }

    sourceDistrictIds.set(districtId, existing);
  }

  console.log('');
  console.log('==============================');
  console.log('SOURCE DISTRICT IDS');
  console.log('==============================');

  for (const [districtId, data] of [...sourceDistrictIds.entries()].sort(
    ([a], [b]) => Number(a) - Number(b),
  )) {
    console.log(
      JSON.stringify({
        sourceDistrictId: districtId,
        cityRecordCount: data.total,
        sampleNames: data.names.slice(0, 8),
      }),
    );
  }

  console.log('');
  console.log('==============================');
  console.log('OUR ACTIVE DISTRICTS');
  console.log('==============================');

  for (const district of districts) {
    console.log(
      JSON.stringify({
        id: district._id.toString(),
        name: district.name,
        code: district.code,
      }),
    );
  }

  console.log('');
  console.log('==============================');
  console.log('SOURCE RECORDS BY DISTRICT');
  console.log('==============================');

  for (const record of cityRecords) {
    console.log(
      JSON.stringify({
        sourceId: record.id,
        sourceDistrictId: record.district_id,
        name: record.name,
        bnName: record.bn_name,
      }),
    );
  }

  console.log('');
  console.log('District code lookup size:', districtByCode.size);

  console.log('');
  console.log('==============================');

  await mongoose.disconnect();

  console.log('Disconnected.');
};

inspectCityDistrictMapping().catch(async (error) => {
  console.error('City district mapping inspection failed:', error);

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  process.exit(1);
});
