import 'dotenv/config';

import crypto from 'crypto';
import mongoose from 'mongoose';

import { Area } from '../models/area.model';
import { District } from '../models/district.model';
import { Division } from '../models/division.model';
import { Upazila } from '../models/upazila.model';

/* -------------------------------------------------------------------------- */
/*                                  Source                                    */
/* -------------------------------------------------------------------------- */

const SOURCE_URL =
  'https://raw.githubusercontent.com/imran110219/geo-vault/refs/heads/main/data/countries/bd/administrative.json';

/* -------------------------------------------------------------------------- */
/*                                  Types                                     */
/* -------------------------------------------------------------------------- */

interface SourceUnion {
  id: string;
  name: string;
  bn_name?: string;
  slug?: string;

  admin_level: string;

  upazila_id: string;
  upazilla_id?: string;

  upazila_pcode?: string;
  district_pcode?: string;
  division_pcode?: string;

  pcode?: string;
}

interface SourceUpazila {
  id: string;
  name: string;
  pcode?: string;
  admin_level: string;

  unions?: SourceUnion[];
}

interface SourceDistrict {
  id: string;
  name: string;
  pcode?: string;
  admin_level: string;

  upazilas?: SourceUpazila[];
}

interface SourceDivision {
  id: string;
  name: string;
  pcode?: string;
  admin_level: string;

  districts?: SourceDistrict[];
}

interface SourceAdministrativeData {
  divisions?: SourceDivision[];
}

interface SeedArea {
  name: string;
  code: string;
  parentLocationId: mongoose.Types.ObjectId;
}

/* -------------------------------------------------------------------------- */
/*                              Helper functions                              */
/* -------------------------------------------------------------------------- */

const normalizeName = (value: string): string =>
  value
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Generate a deterministic fallback code when the source
 * does not provide a p-code.
 *
 * SHA-1 is used only for deterministic identification here.
 * It is not used for security.
 */
const generateFallbackAreaCode = (
  parentLocationId: mongoose.Types.ObjectId,
  name: string,
): string => {
  const source = `${parentLocationId.toString()}:${normalizeName(name)}`;

  const hash = crypto.createHash('sha1').update(source).digest('hex').slice(0, 24);

  return `AR-${hash}`;
};

const generateAreaCode = (
  parentLocationId: mongoose.Types.ObjectId,
  union: SourceUnion,
): string => {
  /**
   * Prefer the source administrative p-code.
   *
   * Example:
   *
   * BD201940714
   *
   * Prefix keeps Niirola Area codes clearly distinguishable
   * from other location codes.
   */
  if (union.pcode) {
    const code = `AR-${union.pcode}`;

    /**
     * Keep this guard aligned with Area.code maxlength.
     */
    if (code.length <= 30) {
      return code;
    }
  }

  return generateFallbackAreaCode(parentLocationId, union.name);
};

/* -------------------------------------------------------------------------- */
/*                              Source fetching                               */
/* -------------------------------------------------------------------------- */

const fetchSource = async (): Promise<SourceAdministrativeData> => {
  const response = await fetch(SOURCE_URL);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch Bangladesh administrative data: ${response.status} ${response.statusText}`,
    );
  }

  const data: unknown = await response.json();

  if (!data || typeof data !== 'object') {
    throw new Error('Invalid administrative source format.');
  }

  return data as SourceAdministrativeData;
};

/* -------------------------------------------------------------------------- */
/*                                    Seed                                    */
/* -------------------------------------------------------------------------- */

const run = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not configured.');
    }

    await mongoose.connect(mongoUri);

    console.log('Connected to MongoDB.');
    console.log('Fetching Bangladesh administrative area data...');

    const source = await fetchSource();

    const divisions = source.divisions ?? [];

    if (divisions.length !== 8) {
      throw new Error(`Unexpected division count: ${divisions.length}. Expected 8.`);
    }

    console.log(`Fetched ${divisions.length} divisions from source.`);

    /* ---------------------------------------------------------------------- */
    /*                         Load current DB hierarchy                       */
    /* ---------------------------------------------------------------------- */

    console.log('Loading current location hierarchy...');

    const [dbDivisions, dbDistricts, dbUpazilas] = await Promise.all([
      Division.find({
        isActive: true,
      })
        .select('_id name code')
        .lean(),

      District.find({
        isActive: true,
      })
        .select('_id name code division')
        .lean(),

      /**
       * Area source currently comes from administrative
       * Upazila → Union data.
       *
       * Thana support exists in the Area model, but this
       * particular public source does not provide canonical
       * Thana → Area records, so we intentionally do not
       * invent them.
       */
      Upazila.find({
        isActive: true,
        type: 'UPAZILA',
      })
        .select('_id name code district type')
        .lean(),
    ]);

    console.log(`  Active divisions : ${dbDivisions.length}`);
    console.log(`  Active districts  : ${dbDistricts.length}`);
    console.log(`  Active upazilas   : ${dbUpazilas.length}`);

    if (dbDivisions.length !== 8) {
      throw new Error(`Expected 8 active divisions, found ${dbDivisions.length}.`);
    }

    if (dbDistricts.length !== 64) {
      throw new Error(`Expected 64 active districts, found ${dbDistricts.length}.`);
    }

    if (dbUpazilas.length !== 495) {
      throw new Error(`Expected 495 active upazilas, found ${dbUpazilas.length}.`);
    }

    /* ---------------------------------------------------------------------- */
    /*                              Lookup maps                                */
    /* ---------------------------------------------------------------------- */

    const divisionByCode = new Map(dbDivisions.map((division) => [division.code, division._id]));

    const districtByCode = new Map(dbDistricts.map((district) => [district.code, district._id]));

    const upazilaByCode = new Map(dbUpazilas.map((upazila) => [upazila.code, upazila._id]));

    /**
     * Name fallback maps.
     *
     * P-code is preferred, but name matching is kept as a
     * fallback because source/database datasets may differ
     * in code availability.
     */
    const divisionByName = new Map(
      dbDivisions.map((division) => [normalizeName(division.name), division._id]),
    );

    const districtByNameAndDivision = new Map(
      dbDistricts.map((district) => [
        `${district.division.toString()}:${normalizeName(district.name)}`,
        district._id,
      ]),
    );

    const upazilaByNameAndDistrict = new Map(
      dbUpazilas.map((upazila) => [
        `${upazila.district.toString()}:${normalizeName(upazila.name)}`,
        upazila._id,
      ]),
    );

    /* ---------------------------------------------------------------------- */
    /*                              Aliases                                    */
    /* ---------------------------------------------------------------------- */

    const DIVISION_ALIASES: Record<string, string> = {
      barisal: 'barishal',
      chittagong: 'chattogram',
      chattagram: 'chattogram',
    };

    const DISTRICT_ALIASES: Record<string, string> = {
      barisal: 'barishal',
      chittagong: 'chattogram',
      comilla: 'cumilla',
      jessore: 'jashore',
      bogra: 'bogura',
      netrokona: 'netrakona',
      chapainawabganj: 'chapainababganj',
    };

    const resolveDivisionId = (sourceDivision: SourceDivision): mongoose.Types.ObjectId | null => {
      if (sourceDivision.pcode) {
        const byCode = divisionByCode.get(sourceDivision.pcode);

        if (byCode) {
          return byCode;
        }
      }

      const normalized = normalizeName(sourceDivision.name);

      const direct = divisionByName.get(normalized);

      if (direct) {
        return direct;
      }

      const aliased = DIVISION_ALIASES[normalized];

      if (!aliased) {
        return null;
      }

      return divisionByName.get(aliased) ?? null;
    };

    const resolveDistrictId = (
      sourceDistrict: SourceDistrict,
      divisionId: mongoose.Types.ObjectId,
    ): mongoose.Types.ObjectId | null => {
      if (sourceDistrict.pcode) {
        const byCode = districtByCode.get(sourceDistrict.pcode);

        if (byCode) {
          return byCode;
        }
      }

      const normalized = normalizeName(sourceDistrict.name);

      const direct = districtByNameAndDivision.get(`${divisionId.toString()}:${normalized}`);

      if (direct) {
        return direct;
      }

      const aliased = DISTRICT_ALIASES[normalized];

      if (!aliased) {
        return null;
      }

      return districtByNameAndDivision.get(`${divisionId.toString()}:${aliased}`) ?? null;
    };

    const resolveUpazilaId = (
      sourceUpazila: SourceUpazila,
      districtId: mongoose.Types.ObjectId,
    ): mongoose.Types.ObjectId | null => {
      if (sourceUpazila.pcode) {
        const byCode = upazilaByCode.get(sourceUpazila.pcode);

        if (byCode) {
          return byCode;
        }
      }

      const normalized = normalizeName(sourceUpazila.name);

      return upazilaByNameAndDistrict.get(`${districtId.toString()}:${normalized}`) ?? null;
    };

    /* ---------------------------------------------------------------------- */
    /*                          Prepare Area records                           */
    /* ---------------------------------------------------------------------- */

    console.log('Preparing area records...');

    const seedAreas: SeedArea[] = [];

    let skipped = 0;

    for (const sourceDivision of divisions) {
      const divisionId = resolveDivisionId(sourceDivision);

      if (!divisionId) {
        throw new Error(
          `Division not found: ${sourceDivision.name} (${sourceDivision.pcode ?? 'no-code'})`,
        );
      }

      for (const sourceDistrict of sourceDivision.districts ?? []) {
        const districtId = resolveDistrictId(sourceDistrict, divisionId);

        if (!districtId) {
          throw new Error(
            `District not found: ${sourceDistrict.name} (${sourceDistrict.pcode ?? 'no-code'})`,
          );
        }

        for (const sourceUpazila of sourceDistrict.upazilas ?? []) {
          const parentLocationId = resolveUpazilaId(sourceUpazila, districtId);

          if (!parentLocationId) {
            console.warn(`Skipping upazila "${sourceUpazila.name}": not found in current DB.`);

            skipped += sourceUpazila.unions?.length ?? 0;

            continue;
          }

          for (const union of sourceUpazila.unions ?? []) {
            if (union.admin_level !== 'union') {
              continue;
            }

            if (!union.name.trim()) {
              skipped += 1;

              console.warn('Skipping union with empty name.');

              continue;
            }

            seedAreas.push({
              name: union.name.trim(),
              code: generateAreaCode(parentLocationId, union),
              parentLocationId,
            });
          }
        }
      }
    }

    if (seedAreas.length === 0) {
      throw new Error('No valid Area records were prepared.');
    }

    /* ---------------------------------------------------------------------- */
    /*                         Duplicate protection                            */
    /* ---------------------------------------------------------------------- */

    const uniqueAreas = new Map<string, SeedArea>();

    for (const area of seedAreas) {
      const key = `${area.parentLocationId.toString()}:${normalizeName(area.name)}`;

      if (!uniqueAreas.has(key)) {
        uniqueAreas.set(key, area);
      }
    }

    const areasToSeed = [...uniqueAreas.values()];

    console.log(`Prepared ${areasToSeed.length} unique area records.`);

    console.log(`Skipped during preparation: ${skipped}`);

    /* ---------------------------------------------------------------------- */
    /*                         Legacy migration + seed                         */
    /* ---------------------------------------------------------------------- */

    console.log('Seeding areas...');

    let created = 0;
    let updated = 0;
    let migrated = 0;

    const sourceCodes = new Set(areasToSeed.map((area) => area.code));

    for (const area of areasToSeed) {
      /**
       * First try the new parentLocation field.
       */
      const existingByParent = await Area.findOne({
        parentLocation: area.parentLocationId,
        name: area.name,
      }).select('_id code isActive');

      if (existingByParent) {
        await Area.updateOne(
          {
            _id: existingByParent._id,
          },
          {
            $set: {
              code: area.code,
              isActive: true,
            },
          },
        );

        updated += 1;
        continue;
      }

      /**
       * Legacy Area documents may still have:
       *
       * upazila: ObjectId
       *
       * Because the schema is moving from `upazila` to
       * `parentLocation`, migrate those records in-place.
       *
       * updateOne is intentionally used instead of document.save()
       * because legacy documents do not yet satisfy the new
       * required parentLocation field.
       */
      const existingLegacy = await Area.findOne({
        upazila: area.parentLocationId,
        name: area.name,
      }).select('_id');

      if (existingLegacy) {
        await Area.updateOne(
          {
            _id: existingLegacy._id,
          },
          {
            $set: {
              parentLocation: area.parentLocationId,
              code: area.code,
              isActive: true,
            },
            $unset: {
              upazila: 1,
            },
          },
        );

        migrated += 1;
        continue;
      }

      await Area.create({
        parentLocation: area.parentLocationId,
        name: area.name,
        code: area.code,
        isActive: true,
      });

      created += 1;
    }

    /* ---------------------------------------------------------------------- */
    /*                       Deactivate stale seeded areas                    */
    /* ---------------------------------------------------------------------- */

    /**
     * Only deactivate Areas created by this seed.
     *
     * This avoids touching manually-created/custom Areas
     * that may use a different code format.
     */
    await Area.updateMany(
      {
        isActive: true,
        code: {
          $regex: /^AR-/,
          $nin: [...sourceCodes],
        },
      },
      {
        $set: {
          isActive: false,
        },
      },
    );

    /* ---------------------------------------------------------------------- */
    /*                              Verification                               */
    /* ---------------------------------------------------------------------- */

    const [
      activeAreas,
      activeAreasWithoutParent,
      activeUpazilas,
      activeThanas,
      activeDistricts,
      activeDivisions,
    ] = await Promise.all([
      Area.countDocuments({
        isActive: true,
        code: {
          $regex: /^AR-/,
        },
      }),

      Area.countDocuments({
        isActive: true,
        $or: [
          {
            parentLocation: {
              $exists: false,
            },
          },
          {
            parentLocation: null,
          },
        ],
      }),

      Upazila.countDocuments({
        isActive: true,
        type: 'UPAZILA',
      }),

      Upazila.countDocuments({
        isActive: true,
        type: 'THANA',
      }),

      District.countDocuments({
        isActive: true,
      }),

      Division.countDocuments({
        isActive: true,
      }),
    ]);

    console.log('');
    console.log('Area seed result:');
    console.log(`  Created  : ${created}`);
    console.log(`  Updated  : ${updated}`);
    console.log(`  Migrated : ${migrated}`);
    console.log(`  Skipped  : ${skipped}`);

    console.log('');
    console.log('Area seed verification:');
    console.log(`  Active divisions : ${activeDivisions}`);
    console.log(`  Active districts  : ${activeDistricts}`);
    console.log(`  Active upazilas   : ${activeUpazilas}`);
    console.log(`  Active thanas     : ${activeThanas}`);
    console.log(`  Active areas      : ${activeAreas}`);
    console.log(`  Areas without parent : ${activeAreasWithoutParent}`);

    if (activeDivisions !== 8) {
      throw new Error(`Area verification failed: expected 8 divisions, found ${activeDivisions}.`);
    }

    if (activeDistricts !== 64) {
      throw new Error(`Area verification failed: expected 64 districts, found ${activeDistricts}.`);
    }

    if (activeUpazilas !== 495) {
      throw new Error(`Area verification failed: expected 495 upazilas, found ${activeUpazilas}.`);
    }

    if (activeAreas === 0) {
      throw new Error('Area verification failed: no active seeded areas found.');
    }

    if (activeAreasWithoutParent !== 0) {
      throw new Error(
        `Area verification failed: ${activeAreasWithoutParent} active Areas have no parentLocation.`,
      );
    }

    console.log('');
    console.log('Bangladesh area seed completed successfully.');

    await mongoose.disconnect();
  } catch (error) {
    console.error('Area seed failed:', error);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
};

void run();
