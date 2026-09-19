import 'dotenv/config';

import mongoose from 'mongoose';

import { District } from '../models';

const mongoUri = process.env.MONGODB_URI;

console.log('Starting district city metadata seed...');

if (!mongoUri) {
  throw new Error('MONGODB_URI is not configured.');
}

/* -------------------------------------------------------------------------- */
/*                              City Metadata                                 */
/* -------------------------------------------------------------------------- */

/**
 * District-level city delivery metadata.
 *
 * The customer frontend must never hardcode district names
 * to determine whether a city delivery path exists.
 *
 * Add supported city districts here as the Niirola city-area
 * data becomes available and verified.
 */
const CITY_DISTRICTS = [
  {
    districtCode: 'BD3026',
    cityName: 'Dhaka',
  },
  {
    districtCode: 'BD1006',
    cityName: 'Barishal',
  },
] as const;

/* -------------------------------------------------------------------------- */
/*                              Seed Function                                 */
/* -------------------------------------------------------------------------- */

const seedDistrictCities = async () => {
  console.log('Connecting to MongoDB...');

  await mongoose.connect(mongoUri);

  console.log('Connected.');

  console.log('');
  console.log('Resetting district city metadata...');

  await District.updateMany(
    {},
    {
      $set: {
        hasCity: false,
        cityName: null,
      },
    },
  );

  let updated = 0;
  let skipped = 0;

  console.log('');
  console.log('Applying city metadata...');

  for (const cityDistrict of CITY_DISTRICTS) {
    const district = await District.findOne({
      code: cityDistrict.districtCode,
      isActive: true,
    });

    if (!district) {
      console.log(`  SKIPPED: ${cityDistrict.districtCode} (${cityDistrict.cityName})`);

      skipped += 1;

      continue;
    }

    district.hasCity = true;
    district.cityName = cityDistrict.cityName;

    await district.save();

    console.log(`  UPDATED: ${district.name} (${district.code}) -> ${district.cityName}`);

    updated += 1;
  }

  const cityDistricts = await District.find({
    isActive: true,
    hasCity: true,
  })
    .select('_id name code cityName')
    .sort({
      name: 1,
    })
    .lean();

  console.log('');
  console.log('==============================');
  console.log('DISTRICT CITY SEED RESULT');
  console.log('==============================');

  console.log(`Updated : ${updated}`);
  console.log(`Skipped : ${skipped}`);
  console.log(`Active city districts : ${cityDistricts.length}`);

  console.log('');

  for (const district of cityDistricts) {
    console.log(
      JSON.stringify(
        {
          id: district._id,
          name: district.name,
          code: district.code,
          cityName: district.cityName,
        },
        null,
        2,
      ),
    );
  }

  console.log('==============================');
  console.log('');

  await mongoose.disconnect();

  console.log('Disconnected.');
};

/* -------------------------------------------------------------------------- */
/*                              Error Handler                                 */
/* -------------------------------------------------------------------------- */

seedDistrictCities().catch(async (error) => {
  console.error('District city metadata seed failed:', error);

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  process.exit(1);
});
