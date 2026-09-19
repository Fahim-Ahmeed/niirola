import 'dotenv/config';

import crypto from 'crypto';
import mongoose from 'mongoose';

import { District } from '../models/district.model';
import { Upazila } from '../models/upazila.model';

/**
 * This seed is a small reconciliation layer for
 * verified Dhaka city THANA records that are missing
 * or may exist under historical/alternate spellings
 * in the source-driven thana.seed.ts.
 *
 * IMPORTANT:
 *
 * 1. Only BD3026 (Dhaka District) is handled here.
 *
 * 2. This seed NEVER converts an existing UPAZILA
 *    into a THANA.
 *
 * 3. This seed NEVER creates Area records for THANA.
 *
 * 4. Existing THANA records are reconciled to the
 *    canonical name.
 *
 * 5. The seed is safe to run repeatedly.
 */

const DHAKA_DISTRICT_CODE = 'BD3026';

interface DhakaThanaReconciliation {
  sourceNames: readonly string[];

  canonicalName: string;
}

/**
 * Verified Dhaka city THANA reconciliation list.
 *
 * sourceNames:
 *   Historical / alternate spellings that may already
 *   exist in the database.
 *
 * canonicalName:
 *   The name that should finally be stored.
 */
const VERIFIED_DHAKA_THANA_RECONCILIATION: readonly DhakaThanaReconciliation[] = [
  {
    sourceNames: ['Bangshal'],

    canonicalName: 'Bangshal',
  },

  {
    sourceNames: ['Biman Bandar', 'Bimanbondor', 'Bimanbandar'],

    canonicalName: 'Bimanbandar',
  },

  {
    sourceNames: ['Darus Salam', 'Darus-Salam'],

    canonicalName: 'Darus-Salam',
  },

  {
    sourceNames: ['Gendaria', 'Gandaria'],

    canonicalName: 'Gandaria',
  },

  {
    sourceNames: ['Kalabagan'],

    canonicalName: 'Kalabagan',
  },

  {
    sourceNames: ['Paltan', 'Paltan Model'],

    canonicalName: 'Paltan',
  },

  {
    sourceNames: ['Vashantek', 'Bhashantek', 'Bsahantek'],

    canonicalName: 'Bhashantek',
  },
] as const;

/**
 * Normalize a name for matching purposes.
 *
 * Example:
 *
 *   "Biman Bandar" -> "biman bandar"
 *   "bimanbandar"  -> "bimanbandar"
 */
const normalizeName = (value: string): string => {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
};

/**
 * Stronger normalization used to identify historical
 * spelling/format variations.
 *
 * Example:
 *
 *   "Biman Bandar" -> "bimanbandar"
 *   "Biman-Bandar" -> "bimanbandar"
 *   "BIMANBANDAR"  -> "bimanbandar"
 */
const normalizeKey = (value: string): string => {
  return normalizeName(value).replace(/[^a-z0-9]+/g, '');
};

/**
 * Generate the same deterministic TH-* code convention
 * used by thana.seed.ts.
 */
const generateThanaCode = (districtId: mongoose.Types.ObjectId, thanaName: string): string => {
  const source = `${districtId.toString()}:${normalizeName(thanaName)}`;

  const hash = crypto.createHash('sha1').update(source).digest('hex').slice(0, 24);

  return `TH-${hash}`;
};

/**
 * Build a lookup set from all source names.
 */
const buildSourceNameKeys = (sourceNames: readonly string[]): Set<string> => {
  return new Set(sourceNames.map(normalizeKey));
};

/**
 * Find an existing THANA by any known historical
 * spelling.
 *
 * We load the THANA records once and reconcile in memory
 * rather than querying MongoDB repeatedly.
 */
const findExistingThana = (
  thanas: Array<{
    _id: mongoose.Types.ObjectId;
    district: mongoose.Types.ObjectId;
    name: string;
    code: string;
    type: 'THANA';
    isActive: boolean;
  }>,
  districtId: mongoose.Types.ObjectId,
  sourceNames: readonly string[],
) => {
  const sourceNameKeys = buildSourceNameKeys(sourceNames);

  return (
    thanas.find((thana) => {
      if (thana.district.toString() !== districtId.toString()) {
        return false;
      }

      return sourceNameKeys.has(normalizeKey(thana.name));
    }) ?? null
  );
};

/**
 * Find an existing canonical UPAZILA with the same
 * normalized identity.
 *
 * Administrative UPAZILA always wins over THANA.
 */
const findConflictingUpazila = (
  upazilas: Array<{
    _id: mongoose.Types.ObjectId;
    district: mongoose.Types.ObjectId;
    name: string;
    code: string;
    type: 'UPAZILA';
    isActive: boolean;
  }>,
  districtId: mongoose.Types.ObjectId,
  sourceNames: readonly string[],
) => {
  const sourceNameKeys = buildSourceNameKeys(sourceNames);

  return (
    upazilas.find((upazila) => {
      if (upazila.district.toString() !== districtId.toString()) {
        return false;
      }

      return sourceNameKeys.has(normalizeKey(upazila.name));
    }) ?? null
  );
};

interface ReconciliationResult {
  action: 'CREATED' | 'UPDATED' | 'EXISTS' | 'SKIPPED_UPAZILA_CONFLICT' | 'SKIPPED_CODE_CONFLICT';

  canonicalName: string;

  oldName?: string;

  newName?: string;

  oldCode?: string;

  newCode?: string;

  id?: string;

  conflictName?: string;

  conflictCode?: string;
}

/**
 * Reconcile one verified Dhaka city THANA.
 */
const reconcileThana = async (
  districtId: mongoose.Types.ObjectId,
  item: DhakaThanaReconciliation,
  existingUpazilas: Array<{
    _id: mongoose.Types.ObjectId;
    district: mongoose.Types.ObjectId;
    name: string;
    code: string;
    type: 'UPAZILA';
    isActive: boolean;
  }>,
  existingThanas: Array<{
    _id: mongoose.Types.ObjectId;
    district: mongoose.Types.ObjectId;
    name: string;
    code: string;
    type: 'THANA';
    isActive: boolean;
  }>,
): Promise<ReconciliationResult> => {
  const { sourceNames, canonicalName } = item;

  /**
   * SAFETY:
   *
   * Never create a THANA when the same administrative
   * identity already exists as a canonical UPAZILA.
   */
  const conflictingUpazila = findConflictingUpazila(existingUpazilas, districtId, sourceNames);

  if (conflictingUpazila) {
    return {
      action: 'SKIPPED_UPAZILA_CONFLICT',

      canonicalName,

      conflictName: conflictingUpazila.name,

      conflictCode: conflictingUpazila.code,

      id: conflictingUpazila._id.toString(),
    };
  }

  /**
   * Check whether this THANA already exists under
   * an alternate/historical spelling.
   */
  const existingThana = findExistingThana(existingThanas, districtId, sourceNames);

  /**
   * The deterministic code for the canonical name.
   */
  const canonicalCode = generateThanaCode(districtId, canonicalName);

  if (existingThana) {
    const oldName = existingThana.name;

    const oldCode = existingThana.code;

    let newName = existingThana.name;
    let newCode = existingThana.code;
    let newIsActive = existingThana.isActive;

    let changed = false;

    /**
     * Always store the canonical name.
     */
    if (existingThana.name !== canonicalName) {
      newName = canonicalName;

      changed = true;
    }

    /**
     * A verified city THANA must remain a THANA.
     *
     * In practice this should already be true because
     * findExistingThana() only receives THANA records.
     */
    if (existingThana.type !== 'THANA') {
      changed = true;
    }

    /**
     * A verified city THANA should be active.
     */
    if (!existingThana.isActive) {
      newIsActive = true;

      changed = true;
    }

    /**
     * Existing generated TH-* codes should follow
     * the canonical deterministic name.
     *
     * Do not overwrite arbitrary external codes.
     */
    if (existingThana.code.startsWith('TH-') && existingThana.code !== canonicalCode) {
      newCode = canonicalCode;

      changed = true;
    }

    if (changed) {
      await Upazila.updateOne(
        {
          _id: existingThana._id,
        },
        {
          $set: {
            name: newName,
            type: 'THANA',
            isActive: newIsActive,
            code: newCode,
          },
        },
      );

      /**
       * Keep our in-memory map synchronized so a later
       * reconciliation cannot accidentally create a duplicate.
       */
      const index = existingThanas.findIndex(
        (thana) => thana._id.toString() === existingThana._id.toString(),
      );

      if (index !== -1) {
        existingThanas[index] = {
          ...existingThanas[index],
          name: newName,
          code: newCode,
          type: 'THANA',
          isActive: newIsActive,
        };
      }

      return {
        action: 'UPDATED',

        canonicalName,

        oldName,

        newName,

        oldCode,

        newCode,

        id: existingThana._id.toString(),
      };
    }

    return {
      action: 'EXISTS',

      canonicalName,

      oldName,

      newName: existingThana.name,

      oldCode,

      newCode: existingThana.code,

      id: existingThana._id.toString(),
    };
  }

  /**
   * No THANA was found by name.
   *
   * Before creating, check whether the deterministic
   * generated code already exists.
   */
  const existingByCode = await Upazila.findOne({
    code: canonicalCode,
  })
    .select('_id district name code type isActive')
    .lean();

  if (existingByCode) {
    /**
     * Never touch a canonical UPAZILA.
     */
    if (existingByCode.type === 'UPAZILA') {
      return {
        action: 'SKIPPED_CODE_CONFLICT',

        canonicalName,

        conflictName: existingByCode.name,

        conflictCode: existingByCode.code,

        id: existingByCode._id.toString(),
      };
    }

    /**
     * Existing THANA with our deterministic code.
     *
     * Reconcile it instead of inserting another record.
     */
    if (existingByCode.type === 'THANA') {
      const changed = existingByCode.name !== canonicalName || !existingByCode.isActive;

      if (changed) {
        await Upazila.updateOne(
          {
            _id: existingByCode._id,
          },
          {
            $set: {
              name: canonicalName,

              type: 'THANA',

              isActive: true,
            },
          },
        );

        return {
          action: 'UPDATED',

          canonicalName,

          oldName: existingByCode.name,

          newName: canonicalName,

          oldCode: existingByCode.code,

          newCode: existingByCode.code,

          id: existingByCode._id.toString(),
        };
      }

      return {
        action: 'EXISTS',

        canonicalName,

        oldName: existingByCode.name,

        newName: existingByCode.name,

        oldCode: existingByCode.code,

        newCode: existingByCode.code,

        id: existingByCode._id.toString(),
      };
    }
  }

  /**
   * Create the missing verified city THANA.
   */
  const created = await Upazila.create({
    district: districtId,

    name: canonicalName,

    code: canonicalCode,

    type: 'THANA',

    isActive: true,
  });

  /**
   * Keep in-memory state synchronized.
   */
  existingThanas.push({
    _id: created._id,

    district: districtId,

    name: created.name,

    code: created.code,

    type: 'THANA',

    isActive: true,
  });

  return {
    action: 'CREATED',

    canonicalName,

    newName: created.name,

    newCode: created.code,

    id: created._id.toString(),
  };
};

/**
 * Seed verified Dhaka city THANA records.
 */
const seedCityThanas = async (): Promise<void> => {
  /**
   * Find the Dhaka district from its canonical
   * administrative code.
   */
  const dhakaDistrict = await District.findOne({
    code: DHAKA_DISTRICT_CODE,

    isActive: true,
  })
    .select('_id name code isActive')
    .lean();

  if (!dhakaDistrict) {
    throw new Error(`Active Dhaka district not found for code ${DHAKA_DISTRICT_CODE}.`);
  }

  console.log(`Dhaka district found: ${dhakaDistrict.name} (${dhakaDistrict.code})`);

  /**
   * Load existing records once.
   *
   * We intentionally include inactive THANA records
   * so they can be reactivated.
   */
  const [existingUpazilas, existingThanas] = await Promise.all([
    Upazila.find({
      district: dhakaDistrict._id,

      type: 'UPAZILA',

      isActive: true,
    })
      .select('_id district name code type isActive')
      .lean(),

    Upazila.find({
      district: dhakaDistrict._id,

      type: 'THANA',
    })
      .select('_id district name code type isActive')
      .lean(),
  ]);

  console.log(`Existing active Dhaka UPAZILAs: ${existingUpazilas.length}`);

  console.log(`Existing Dhaka THANAs: ${existingThanas.length}`);

  let created = 0;
  let updated = 0;
  let existing = 0;
  let skippedUpazilaConflict = 0;
  let skippedCodeConflict = 0;

  console.log('');
  console.log('Reconciling verified Dhaka city THANAs...');

  for (const item of VERIFIED_DHAKA_THANA_RECONCILIATION) {
    try {
      const result = await reconcileThana(
        dhakaDistrict._id,
        item,
        existingUpazilas,
        existingThanas,
      );

      switch (result.action) {
        case 'CREATED':
          created++;

          console.log(`[CREATED] ${result.canonicalName} → ${result.newCode}`);

          break;

        case 'UPDATED':
          updated++;

          console.log(`[UPDATED] ${result.oldName} → ${result.newName}`);

          if (result.oldCode !== result.newCode) {
            console.log(`          code: ${result.oldCode} → ${result.newCode}`);
          }

          break;

        case 'EXISTS':
          existing++;

          console.log(`[EXISTS]  ${result.canonicalName}`);

          break;

        case 'SKIPPED_UPAZILA_CONFLICT':
          skippedUpazilaConflict++;

          console.warn(`[SKIPPED] ${result.canonicalName}`);

          console.warn(
            `          UPAZILA already exists: ${result.conflictName} (${result.conflictCode})`,
          );

          break;

        case 'SKIPPED_CODE_CONFLICT':
          skippedCodeConflict++;

          console.warn(`[SKIPPED] ${result.canonicalName}`);

          console.warn(
            `          Existing location owns generated code: ${result.conflictName} (${result.conflictCode})`,
          );

          break;

        default:
          break;
      }
    } catch (error) {
      console.error(`[FAILED] ${item.canonicalName}`);

      throw error;
    }
  }

  console.log('');
  console.log('City THANA seed result:');

  console.log(`  Created                    : ${created}`);

  console.log(`  Updated                    : ${updated}`);

  console.log(`  Already existing           : ${existing}`);

  console.log(`  Skipped UPAZILA conflict   : ${skippedUpazilaConflict}`);

  console.log(`  Skipped code conflict      : ${skippedCodeConflict}`);
};

/**
 * Verify the final Dhaka city THANA state.
 */
const verifyCityThanas = async (): Promise<void> => {
  const [activeDhakaThanas, activeDhakaUpazilas, inactiveDhakaThanas] = await Promise.all([
    Upazila.countDocuments({
      district: (
        await District.findOne({
          code: DHAKA_DISTRICT_CODE,

          isActive: true,
        })
          .select('_id')
          .lean()
      )?._id,

      type: 'THANA',

      isActive: true,
    }),

    Upazila.countDocuments({
      district: (
        await District.findOne({
          code: DHAKA_DISTRICT_CODE,

          isActive: true,
        })
          .select('_id')
          .lean()
      )?._id,

      type: 'UPAZILA',

      isActive: true,
    }),

    Upazila.countDocuments({
      district: (
        await District.findOne({
          code: DHAKA_DISTRICT_CODE,

          isActive: true,
        })
          .select('_id')
          .lean()
      )?._id,

      type: 'THANA',

      isActive: false,
    }),
  ]);

  console.log('');
  console.log('Dhaka city THANA verification:');

  console.log(`  Active UPAZILAs : ${activeDhakaUpazilas}`);

  console.log(`  Active THANAs   : ${activeDhakaThanas}`);

  console.log(`  Inactive THANAs : ${inactiveDhakaThanas}`);
};

/**
 * Standalone seed runner.
 */
const run = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not configured.');
    }

    await mongoose.connect(mongoUri);

    console.log('Connected to MongoDB.');

    await seedCityThanas();

    await verifyCityThanas();

    console.log('');
    console.log('Dhaka city THANA seed completed successfully.');

    await mongoose.disconnect();

    console.log('Disconnected from MongoDB.');
  } catch (error) {
    console.error('Dhaka city THANA seed failed:', error);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
};

void run();
