import mongoose from 'mongoose';

/* -------------------------------------------------------------------------- */
/*                              Configuration                                 */
/* -------------------------------------------------------------------------- */

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not defined');
}

/* -------------------------------------------------------------------------- */
/*                              Source URL                                    */
/* -------------------------------------------------------------------------- */

const SOURCE_URL = 'https://lgd.gov.bd/pages/static-pages/6941401cc4774958d7b54951';

/* -------------------------------------------------------------------------- */
/*                              Source Parser                                 */
/* -------------------------------------------------------------------------- */

const fetchSource = async (): Promise<string> => {
  const response = await fetch(SOURCE_URL);

  if (!response.ok) {
    throw new Error(`PAURASHAVA_SOURCE_FETCH_FAILED: ${response.status} ${response.statusText}`);
  }

  return response.text();
};

/* -------------------------------------------------------------------------- */
/*                               Main Logic                                   */
/* -------------------------------------------------------------------------- */

const main = async () => {
  try {
    await mongoose.connect(MONGODB_URI);

    console.log('Connected to MongoDB.');
    console.log('');

    console.log('Fetching Paurashava source...');
    console.log(`Source: ${SOURCE_URL}`);
    console.log('');

    const source = await fetchSource();

    console.log('Paurashava source fetched successfully.');
    console.log(`Source length: ${source.length}`);

    const lowerSource = source.toLowerCase();

    const hasPaurashavaKeyword =
      lowerSource.includes('paurashava') || lowerSource.includes('pourashava');

    console.log(`Contains Paurashava keyword: ${hasPaurashavaKeyword}`);

    console.log('');
    console.log('This script is inspection-only. No database records were modified.');
  } catch (error) {
    console.error('');
    console.error('Paurashava source inspection failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
};

void main();
