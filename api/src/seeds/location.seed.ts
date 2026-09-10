import 'dotenv/config';

import mongoose from 'mongoose';

import { Area, District, Division, Upazila } from '../models';

/* -------------------------------------------------------------------------- */
/*                              Seed Data Types                               */
/* -------------------------------------------------------------------------- */

interface DivisionSeed {
  name: string;
  code: string;
  districts: {
    name: string;
    code: string;
    upazilas: {
      name: string;
      code: string;
      areas: {
        name: string;
        code: string;
      }[];
    }[];
  }[];
}

/* -------------------------------------------------------------------------- */
/*                              Location Seed Data                            */
/* -------------------------------------------------------------------------- */

/**
 * IMPORTANT:
 *
 * This is the structure expected by the seed system.
 *
 * Actual Bangladesh location data should be populated from a verified
 * administrative/courier dataset before production use.
 *
 * Area data is intentionally project-specific because "Area" is being used
 * as an e-commerce delivery locality rather than a strict Bangladesh
 * administrative level.
 */
const locationSeedData: DivisionSeed[] = [
  {
    name: 'Dhaka',
    code: 'DHA',
    districts: [
      {
        name: 'Dhaka',
        code: 'DHA-DHK',
        upazilas: [
          {
            name: 'Dhanmondi',
            code: 'DHA-DHK-DHA',
            areas: [
              {
                name: 'Dhanmondi 27',
                code: 'DHA-DHK-DHA-27',
              },
              {
                name: 'Dhanmondi 32',
                code: 'DHA-DHK-DHA-32',
              },
            ],
          },
          {
            name: 'Mirpur',
            code: 'DHA-DHK-MIR',
            areas: [
              {
                name: 'Mirpur 1',
                code: 'DHA-DHK-MIR-01',
              },
              {
                name: 'Mirpur 10',
                code: 'DHA-DHK-MIR-10',
              },
            ],
          },
        ],
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*                              Seed Functions                                */
/* -------------------------------------------------------------------------- */

const seedAreas = async (
  upazilaId: mongoose.Types.ObjectId,
  areas: DivisionSeed['districts'][number]['upazilas'][number]['areas'],
) => {
  for (const areaData of areas) {
    await Area.updateOne(
      {
        upazila: upazilaId,
        code: areaData.code,
      },
      {
        $set: {
          upazila: upazilaId,
          name: areaData.name,
          code: areaData.code,
          isActive: true,
        },
      },
      {
        upsert: true,
      },
    );
  }
};

const seedUpazilas = async (
  districtId: mongoose.Types.ObjectId,
  upazilas: DivisionSeed['districts'][number]['upazilas'],
) => {
  for (const upazilaData of upazilas) {
    const upazila = await Upazila.findOneAndUpdate(
      {
        district: districtId,
        code: upazilaData.code,
      },
      {
        $set: {
          district: districtId,
          name: upazilaData.name,
          code: upazilaData.code,
          isActive: true,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );

    if (!upazila) {
      throw new Error(`Failed to seed upazila: ${upazilaData.name}`);
    }

    await seedAreas(upazila._id, upazilaData.areas);
  }
};

const seedDistricts = async (
  divisionId: mongoose.Types.ObjectId,
  districts: DivisionSeed['districts'],
) => {
  for (const districtData of districts) {
    const district = await District.findOneAndUpdate(
      {
        division: divisionId,
        code: districtData.code,
      },
      {
        $set: {
          division: divisionId,
          name: districtData.name,
          code: districtData.code,
          isActive: true,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );

    if (!district) {
      throw new Error(`Failed to seed district: ${districtData.name}`);
    }

    await seedUpazilas(district._id, districtData.upazilas);
  }
};

/* -------------------------------------------------------------------------- */
/*                              Main Seed Function                            */
/* -------------------------------------------------------------------------- */

export const seedLocations = async () => {
  for (const divisionData of locationSeedData) {
    const division = await Division.findOneAndUpdate(
      {
        code: divisionData.code,
      },
      {
        $set: {
          name: divisionData.name,
          code: divisionData.code,
          isActive: true,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );

    if (!division) {
      throw new Error(`Failed to seed division: ${divisionData.name}`);
    }

    await seedDistricts(division._id, divisionData.districts);
  }

  console.log('Location seed completed successfully.');
};

/* -------------------------------------------------------------------------- */
/*                           Standalone Seed Runner                            */
/* -------------------------------------------------------------------------- */

const run = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not configured.');
    }

    await mongoose.connect(mongoUri);

    console.log('Connected to MongoDB.');

    await seedLocations();

    await mongoose.disconnect();

    console.log('Disconnected from MongoDB.');
    process.exit(0);
  } catch (error) {
    console.error('Location seed failed:', error);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
};

if (require.main === module) {
  void run();
}
