import 'dotenv/config';

import mongoose from 'mongoose';

import { District } from '../models';

/* -------------------------------------------------------------------------- */
/*                              Configuration                                 */
/* -------------------------------------------------------------------------- */

const CITY_CORPORATION_URL = 'https://lgd.gov.bd/pages/static-pages/69414021c4774958d7b54bbc';

const PAURASHAVA_URL = 'https://lgd.gov.bd/pages/static-pages/6941401cc4774958d7b54951';

/* -------------------------------------------------------------------------- */
/*                                Types                                       */
/* -------------------------------------------------------------------------- */

interface DistrictDocument {
  _id: mongoose.Types.ObjectId;
  name: string;
  code: string;
}

/* -------------------------------------------------------------------------- */
/*                              Helpers                                       */
/* -------------------------------------------------------------------------- */

/**
 * Extract readable text from an HTML document.
 *
 * This script is intentionally read-only. It does not create
 * or modify any UrbanLocality records.
 */
const extractText = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();

/* -------------------------------------------------------------------------- */
/*                         Source Fetching                                     */
/* -------------------------------------------------------------------------- */

const fetchPage = async (url: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Source request failed: ${response.status} ${response.statusText}`);
  }

  return response.text();
};

/* -------------------------------------------------------------------------- */
/*                    City Corporation Extraction                             */
/* -------------------------------------------------------------------------- */

/**
 * The LGD page structure can change.
 *
 * We intentionally do not try to automatically invent district
 * relationships from HTML. Instead, this function reports the
 * page text so the source can be inspected safely.
 */
const inspectCityCorporationSource = async () => {
  const html = await fetchPage(CITY_CORPORATION_URL);

  const text = extractText(html);

  console.log('\n========================================');
  console.log('CITY CORPORATION SOURCE');
  console.log('========================================\n');

  console.log(`Source URL: ${CITY_CORPORATION_URL}\n`);

  console.log(`Extracted text length: ${text.length}`);

  console.log('\nFirst 5000 characters:\n');
  console.log(text.slice(0, 5000));
};

/* -------------------------------------------------------------------------- */
/*                       Paurashava Extraction                                */
/* -------------------------------------------------------------------------- */

const inspectPaurashavaSource = async () => {
  const html = await fetchPage(PAURASHAVA_URL);

  const text = extractText(html);

  console.log('\n========================================');
  console.log('PAURASHAVA SOURCE');
  console.log('========================================\n');

  console.log(`Source URL: ${PAURASHAVA_URL}\n`);

  console.log(`Extracted text length: ${text.length}`);

  console.log('\nFirst 5000 characters:\n');
  console.log(text.slice(0, 5000));
};

/* -------------------------------------------------------------------------- */
/*                       Existing Districts                                   */
/* -------------------------------------------------------------------------- */

const inspectDistricts = async () => {
  const districts = (await District.find({
    isActive: true,
  })
    .select('_id name code')
    .sort({ name: 1 })
    .lean()) as DistrictDocument[];

  console.log('\n========================================');
  console.log('NIIROLA DISTRICTS');
  console.log('========================================\n');

  console.log(`Active districts: ${districts.length}\n`);

  for (const district of districts) {
    console.log(`${district.code} | ${district.name} | ${district._id}`);
  }
};

/* -------------------------------------------------------------------------- */
/*                                  Main                                      */
/* -------------------------------------------------------------------------- */

const main = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);

    console.log('Connected to MongoDB.');

    await inspectDistricts();

    await inspectCityCorporationSource();

    await inspectPaurashavaSource();

    console.log('\n========================================');

    console.log('No database changes were made.');

    console.log('UrbanLocality verification completed.');
  } catch (error) {
    console.error('\nUrbanLocality verification failed.');

    console.error(error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log('\nDisconnected.');
  }
};

void main();
