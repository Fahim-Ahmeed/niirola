import 'dotenv/config';

const URBAN_SOURCE_URL =
  'https://raw.githubusercontent.com/imran110219/geo-vault/refs/heads/main/data/countries/bd/formats/upazilas/upazilas.json';

interface SourceRecord {
  [key: string]: unknown;
}

interface PhpMyAdminTable {
  type?: string;
  name?: string;
  data?: SourceRecord[];
}

const inspectUrbanLocationSource = async () => {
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
  console.log('==============================');
  console.log('SOURCE SUMMARY');
  console.log('==============================');

  console.log(`Top-level records : ${source.length}`);
  console.log(`Actual records    : ${records.length}`);
  console.log(`City records      : ${cityRecords.length}`);

  console.log('');
  console.log('==============================');
  console.log('CITY RECORD KEYS');
  console.log('==============================');

  const keys = new Set<string>();

  for (const record of cityRecords) {
    Object.keys(record).forEach((key) => keys.add(key));
  }

  console.log([...keys].sort().join('\n'));

  console.log('');
  console.log('==============================');
  console.log('FIRST CITY RECORD');
  console.log('==============================');

  console.log(JSON.stringify(cityRecords[0], null, 2));

  console.log('');
  console.log('==============================');
  console.log('CITY RECORDS');
  console.log('==============================');

  for (const record of cityRecords) {
    console.log(JSON.stringify(record));
  }

  console.log('');
  console.log('==============================');
};

inspectUrbanLocationSource().catch((error) => {
  console.error('Urban source inspection failed:', error);
  process.exit(1);
});
