import 'dotenv/config';

import mongoose from 'mongoose';

import { District } from '../models';

/* -------------------------------------------------------------------------- */
/*                              Types                                         */
/* -------------------------------------------------------------------------- */

interface DistrictDocument {
  _id: mongoose.Types.ObjectId;
  name: string;
  code: string;
}

interface CityCorporationMapping {
  sourceName: string;
  districtCode: string;
  expectedDistrictName: string;
}

/* -------------------------------------------------------------------------- */
/*                    Official LGD City Corporation List                      */
/* -------------------------------------------------------------------------- */

/**
 * Current City Corporation list verified from the official
 * Local Government Division source.
 *
 * District mapping is explicit because a City Corporation
 * belongs to a specific district in our UrbanLocality model.
 */
const CITY_CORPORATIONS: CityCorporationMapping[] = [
  {
    sourceName: 'Dhaka North City Corporation',
    districtCode: 'BD3026',
    expectedDistrictName: 'Dhaka',
  },
  {
    sourceName: 'Dhaka South City Corporation',
    districtCode: 'BD3026',
    expectedDistrictName: 'Dhaka',
  },
  {
    sourceName: 'Chattogram City Corporation',
    districtCode: 'BD2015',
    expectedDistrictName: 'Chattogram',
  },
  {
    sourceName: 'Khulna City Corporation',
    districtCode: 'BD4047',
    expectedDistrictName: 'Khulna',
  },
  {
    sourceName: 'Rajshahi City Corporation',
    districtCode: 'BD5081',
    expectedDistrictName: 'Rajshahi',
  },
  {
    sourceName: 'Barishal City Corporation',
    districtCode: 'BD1006',
    expectedDistrictName: 'Barishal',
  },
  {
    sourceName: 'Sylhet City Corporation',
    districtCode: 'BD6091',
    expectedDistrictName: 'Sylhet',
  },
  {
    sourceName: 'Narayanganj City Corporation',
    districtCode: 'BD3067',
    expectedDistrictName: 'Narayanganj',
  },
  {
    sourceName: 'Cumilla City Corporation',
    districtCode: 'BD2019',
    expectedDistrictName: 'Cumilla',
  },
  {
    sourceName: 'Rangpur City Corporation',
    districtCode: 'BD5585',
    expectedDistrictName: 'Rangpur',
  },
  {
    sourceName: 'Gazipur City Corporation',
    districtCode: 'BD3033',
    expectedDistrictName: 'Gazipur',
  },
];

/* -------------------------------------------------------------------------- */
/*                              Main Audit                                    */
/* -------------------------------------------------------------------------- */

const verifyMapping = async () => {
  const districts = (await District.find({
    isActive: true,
  })
    .select('_id name code')
    .sort({ name: 1 })
    .lean()) as DistrictDocument[];

  const districtByCode = new Map(districts.map((district) => [district.code, district]));

  console.log(`Active districts: ${districts.length}`);

  console.log(`Expected city corporations: ${CITY_CORPORATIONS.length}`);

  console.log('\n========================================');

  console.log('CITY CORPORATION → DISTRICT');

  console.log('========================================\n');

  let passed = 0;
  let failed = 0;

  for (const mapping of CITY_CORPORATIONS) {
    const district = districtByCode.get(mapping.districtCode);

    if (!district) {
      failed += 1;

      console.log(`❌ ${mapping.sourceName}`);

      console.log(`   Expected: ${mapping.districtCode} | ${mapping.expectedDistrictName}`);

      console.log('   Result: district not found');

      continue;
    }

    if (district.name !== mapping.expectedDistrictName) {
      failed += 1;

      console.log(`❌ ${mapping.sourceName}`);

      console.log(`   Expected: ${mapping.districtCode} | ${mapping.expectedDistrictName}`);

      console.log(`   Actual:   ${district.code} | ${district.name}`);

      continue;
    }

    passed += 1;

    console.log(`✅ ${mapping.sourceName}`);

    console.log(`   → ${district.name} (${district.code})`);

    console.log(`   → ${district._id}`);
  }

  console.log('\n========================================');

  console.log('SUMMARY');

  console.log('========================================');

  console.log(`Passed : ${passed}`);

  console.log(`Failed : ${failed}`);

  console.log(`Total  : ${CITY_CORPORATIONS.length}`);

  if (failed > 0) {
    throw new Error('CITY_CORPORATION_MAPPING_FAILED');
  }

  console.log('\nCity Corporation mapping verified successfully.');

  console.log('No database changes were made.');
};

/* -------------------------------------------------------------------------- */
/*                                  Main                                      */
/* -------------------------------------------------------------------------- */

const main = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);

    console.log('Connected to MongoDB.\n');

    await verifyMapping();
  } catch (error) {
    console.error('\nCity Corporation verification failed.');

    console.error(error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log('\nDisconnected.');
  }
};

void main();
