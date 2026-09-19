import 'dotenv/config';

import mongoose from 'mongoose';

import { District, Division, Upazila } from '../models';

/* -------------------------------------------------------------------------- */
/*                              Source Configuration                          */
/* -------------------------------------------------------------------------- */

/**
 * Bangladesh administrative reference dataset.
 *
 * Current source contains:
 * - 8 divisions
 * - 64 districts
 * - 495 upazilas
 *
 * These records represent official administrative Upazilas.
 *
 * Thana records are intentionally NOT mixed into this source because the
 * source dataset does not provide a separate Thana layer.
 *
 * Area is also NOT seeded here because Niirola uses Area as a delivery
 * locality under an Upazila/Thana.
 */
const LOCATION_SOURCE = {
  divisions:
    'https://raw.githubusercontent.com/open-admin-data/bangladesh-administrative-divisions/main/data/all-division.json',

  districts:
    'https://raw.githubusercontent.com/open-admin-data/bangladesh-administrative-divisions/main/data/all-district.json',

  upazilas:
    'https://raw.githubusercontent.com/open-admin-data/bangladesh-administrative-divisions/main/data/all-upazila.json',
} as const;

/**
 * Old development seed records that are not part of the canonical source
 * are deactivated instead of deleted.
 *
 * This protects existing Address references.
 */
const CLEAN_LEGACY_LOCATION_DATA = true;

/* -------------------------------------------------------------------------- */
/*                              Source Types                                  */
/* -------------------------------------------------------------------------- */

interface SourceName {
  local: string;
  en: string;
  slug?: string;
}

interface SourceRecord {
  id: string;
  level: number;

  name: SourceName;

  code?: {
    id?: string;
    iso?: string | null;
  };

  parent?: {
    id: string;
    level: number;
    name?: SourceName;
  } | null;
}

type SourceDivision = SourceRecord;
type SourceDistrict = SourceRecord;
type SourceUpazila = SourceRecord;

/* -------------------------------------------------------------------------- */
/*                              Fetch Helpers                                 */
/* -------------------------------------------------------------------------- */

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch location data: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
};

const getRecordCode = (record: SourceRecord): string => {
  return record.code?.id ?? record.id;
};

const getRecordName = (record: SourceRecord): string => {
  return record.name.en.trim();
};

/* -------------------------------------------------------------------------- */
/*                              Validation                                    */
/* -------------------------------------------------------------------------- */

const validateSourceData = (
  divisions: SourceDivision[],
  districts: SourceDistrict[],
  upazilas: SourceUpazila[],
) => {
  if (divisions.length !== 8) {
    throw new Error(`Unexpected division count. Expected 8, received ${divisions.length}.`);
  }

  if (districts.length !== 64) {
    throw new Error(`Unexpected district count. Expected 64, received ${districts.length}.`);
  }

  if (upazilas.length < 490) {
    throw new Error(
      `Unexpected upazila count. Expected at least 490, received ${upazilas.length}.`,
    );
  }

  const divisionIds = new Set(divisions.map((division) => division.id));

  const districtIds = new Set(districts.map((district) => district.id));

  for (const district of districts) {
    if (!district.parent?.id) {
      throw new Error(`District "${getRecordName(district)}" has no parent division.`);
    }

    if (!divisionIds.has(district.parent.id)) {
      throw new Error(
        `District "${getRecordName(
          district,
        )}" references unknown division "${district.parent.id}".`,
      );
    }
  }

  for (const upazila of upazilas) {
    if (!upazila.parent?.id) {
      throw new Error(`Upazila "${getRecordName(upazila)}" has no parent district.`);
    }

    if (!districtIds.has(upazila.parent.id)) {
      throw new Error(
        `Upazila "${getRecordName(upazila)}" references unknown district "${upazila.parent.id}".`,
      );
    }
  }
};

/* -------------------------------------------------------------------------- */
/*                              Seed Divisions                                */
/* -------------------------------------------------------------------------- */

const seedDivisions = async (
  divisions: SourceDivision[],
): Promise<Map<string, mongoose.Types.ObjectId>> => {
  const divisionMap = new Map<string, mongoose.Types.ObjectId>();

  for (const divisionData of divisions) {
    const code = getRecordCode(divisionData);
    const name = getRecordName(divisionData);

    /**
     * First try canonical code.
     *
     * If an old development record has the same name but an old code,
     * reconcile it by name to avoid unique-name conflicts.
     */
    let division = await Division.findOne({
      code,
    });

    if (!division) {
      division = await Division.findOne({
        name,
      });
    }

    if (division) {
      division.name = name;
      division.code = code;
      division.isActive = true;

      await division.save();
    } else {
      division = await Division.create({
        name,
        code,
        isActive: true,
      });
    }

    divisionMap.set(divisionData.id, division._id);
  }

  return divisionMap;
};

/* -------------------------------------------------------------------------- */
/*                              Seed Districts                                */
/* -------------------------------------------------------------------------- */

const seedDistricts = async (
  districts: SourceDistrict[],
  divisionMap: Map<string, mongoose.Types.ObjectId>,
): Promise<Map<string, mongoose.Types.ObjectId>> => {
  const districtMap = new Map<string, mongoose.Types.ObjectId>();

  for (const districtData of districts) {
    const parentDivisionId = districtData.parent?.id;

    if (!parentDivisionId) {
      throw new Error(`District "${getRecordName(districtData)}" does not have a parent division.`);
    }

    const divisionId = divisionMap.get(parentDivisionId);

    if (!divisionId) {
      throw new Error(`Division not found for district "${getRecordName(districtData)}".`);
    }

    const code = getRecordCode(districtData);
    const name = getRecordName(districtData);

    /**
     * Prefer canonical code.
     *
     * If a legacy district has the same name under the same division,
     * reconcile it instead of creating a duplicate.
     */
    let district = await District.findOne({
      code,
    });

    if (!district) {
      district = await District.findOne({
        division: divisionId,
        name,
      });
    }

    if (district) {
      district.division = divisionId;
      district.name = name;
      district.code = code;
      district.isActive = true;

      await district.save();
    } else {
      district = await District.create({
        division: divisionId,
        name,
        code,
        isActive: true,
      });
    }

    districtMap.set(districtData.id, district._id);
  }

  return districtMap;
};

/* -------------------------------------------------------------------------- */
/*                              Seed Upazilas                                 */
/* -------------------------------------------------------------------------- */

const seedUpazilas = async (
  upazilas: SourceUpazila[],
  districtMap: Map<string, mongoose.Types.ObjectId>,
): Promise<void> => {
  for (const upazilaData of upazilas) {
    const parentDistrictId = upazilaData.parent?.id;

    if (!parentDistrictId) {
      throw new Error(`Upazila "${getRecordName(upazilaData)}" does not have a parent district.`);
    }

    const districtId = districtMap.get(parentDistrictId);

    if (!districtId) {
      throw new Error(`District not found for upazila "${getRecordName(upazilaData)}".`);
    }

    const code = getRecordCode(upazilaData);
    const name = getRecordName(upazilaData);

    /**
     * Prefer canonical code.
     *
     * If a legacy record has the same name under the same district,
     * reconcile it instead of creating a duplicate.
     *
     * IMPORTANT:
     * Every record coming from this source is an official UPAZILA.
     */
    let upazila = await Upazila.findOne({
      code,
    });

    if (!upazila) {
      upazila = await Upazila.findOne({
        district: districtId,
        name,
      });
    }

    if (upazila) {
      upazila.district = districtId;
      upazila.name = name;
      upazila.code = code;
      upazila.type = 'UPAZILA';
      upazila.isActive = true;

      await upazila.save();
    } else {
      upazila = await Upazila.create({
        district: districtId,
        name,
        code,
        type: 'UPAZILA',
        isActive: true,
      });
    }
  }
};

/* -------------------------------------------------------------------------- */
/*                        Deactivate Legacy Locations                         */
/* -------------------------------------------------------------------------- */

const deactivateLegacyLocations = async (
  divisions: SourceDivision[],
  districts: SourceDistrict[],
  upazilas: SourceUpazila[],
) => {
  if (!CLEAN_LEGACY_LOCATION_DATA) {
    return;
  }

  const validDivisionCodes = divisions.map(getRecordCode);

  const validDistrictCodes = districts.map(getRecordCode);

  const validUpazilaCodes = upazilas.map(getRecordCode);

  await Division.updateMany(
    {
      code: {
        $nin: validDivisionCodes,
      },
    },
    {
      $set: {
        isActive: false,
      },
    },
  );

  await District.updateMany(
    {
      code: {
        $nin: validDistrictCodes,
      },
    },
    {
      $set: {
        isActive: false,
      },
    },
  );

  /**
   * Only deactivate legacy UPAZILA records.
   *
   * THANA records will be seeded separately and therefore must
   * not be touched by this operation.
   */
  await Upazila.updateMany(
    {
      type: 'UPAZILA',
      code: {
        $nin: validUpazilaCodes,
      },
    },
    {
      $set: {
        isActive: false,
      },
    },
  );
};

/* -------------------------------------------------------------------------- */
/*                              Verification                                  */
/* -------------------------------------------------------------------------- */

const verifySeed = async () => {
  const [activeDivisionCount, activeDistrictCount, activeUpazilaCount, activeThanaCount] =
    await Promise.all([
      Division.countDocuments({
        isActive: true,
      }),

      District.countDocuments({
        isActive: true,
      }),

      Upazila.countDocuments({
        type: 'UPAZILA',
        isActive: true,
      }),

      Upazila.countDocuments({
        type: 'THANA',
        isActive: true,
      }),
    ]);

  console.log('');
  console.log('Location seed verification:');
  console.log(`  Active divisions : ${activeDivisionCount}`);
  console.log(`  Active districts : ${activeDistrictCount}`);
  console.log(`  Active upazilas  : ${activeUpazilaCount}`);
  console.log(`  Active thanas    : ${activeThanaCount}`);
  console.log('');

  if (activeDivisionCount !== 8) {
    throw new Error(
      `Verification failed: expected 8 active divisions, received ${activeDivisionCount}.`,
    );
  }

  if (activeDistrictCount !== 64) {
    throw new Error(
      `Verification failed: expected 64 active districts, received ${activeDistrictCount}.`,
    );
  }

  if (activeUpazilaCount < 490) {
    throw new Error(
      `Verification failed: expected at least 490 active upazilas, received ${activeUpazilaCount}.`,
    );
  }
};

/* -------------------------------------------------------------------------- */
/*                              Main Seed Function                            */
/* -------------------------------------------------------------------------- */

export const seedLocations = async () => {
  console.log('Fetching Bangladesh administrative data...');

  const [divisions, districts, upazilas] = await Promise.all([
    fetchJson<SourceDivision[]>(LOCATION_SOURCE.divisions),

    fetchJson<SourceDistrict[]>(LOCATION_SOURCE.districts),

    fetchJson<SourceUpazila[]>(LOCATION_SOURCE.upazilas),
  ]);

  console.log(
    `Fetched ${divisions.length} divisions, ` +
      `${districts.length} districts, ` +
      `${upazilas.length} upazilas.`,
  );

  validateSourceData(divisions, districts, upazilas);

  console.log('Seeding divisions...');

  const divisionMap = await seedDivisions(divisions);

  console.log('Seeding districts...');

  const districtMap = await seedDistricts(districts, divisionMap);

  console.log('Seeding upazilas...');

  await seedUpazilas(upazilas, districtMap);

  console.log('Deactivating legacy location records...');

  await deactivateLegacyLocations(divisions, districts, upazilas);

  await verifySeed();

  console.log('Bangladesh administrative location seed completed successfully.');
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
