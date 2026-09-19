import 'dotenv/config';

import mongoose, { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { ShippingRate } from '../models/shipping-rate.model';
import { ShippingZone } from '../models/shipping-zone.model';

import {
  calculateShippingRate,
  createShippingRate,
  findMatchingShippingRate,
  getAvailableShippingRates,
} from '../services/shipping-rate.service';

const MONGO_URI = process.env.MONGODB_URI ?? process.env.MONGO_URI ?? process.env.DATABASE_URL;

if (!MONGO_URI) {
  throw new Error(
    'MongoDB connection string not found. Set MONGODB_URI, MONGO_URI, or DATABASE_URL.',
  );
}

const TEST_PREFIX = 'SHIPPING_RATE_TEST';

let testZoneId: string;
let primaryProviderId: string;
let fallbackProviderId: string;

const createdRateIds: Types.ObjectId[] = [];
const createdProviderIds: Types.ObjectId[] = [];

const assert = (condition: unknown, message: string) => {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
};

const logPass = (message: string) => {
  console.log(`PASS: ${message}`);
};

const logSection = (message: string) => {
  console.log('\n========================================');
  console.log(message);
  console.log('========================================');
};

const createTestProvider = async (suffix: string) => {
  const provider = await CourierProvider.create({
    name: `${TEST_PREFIX} Provider ${suffix}`,
    code: `${TEST_PREFIX}_${suffix}_${Date.now()}`.toUpperCase(),
    description: 'Temporary provider for shipping rate runtime tests',
    supportsCOD: true,
    supportsTracking: true,
    supportsWebhook: false,
    priority: 999,
    isActive: true,
    apiConfig: {
      environment: 'sandbox',
    },
  });

  createdProviderIds.push(provider._id);

  return provider;
};

const createTestRate = async (data: {
  courierProviderId: string;
  shippingZoneId: string;
  minWeight: number;
  maxWeight: number;
  baseCost: number;
  additionalWeightStep?: number;
  additionalWeightCost?: number;
  codFeePercent?: number;
}) => {
  const rate = await createShippingRate({
    courierProviderId: data.courierProviderId,
    shippingZoneId: data.shippingZoneId,
    minWeight: data.minWeight,
    maxWeight: data.maxWeight,
    baseCost: data.baseCost,
    additionalWeightStep: data.additionalWeightStep,
    additionalWeightCost: data.additionalWeightCost,
    codFeePercent: data.codFeePercent ?? 0,
    isActive: true,
  });

  createdRateIds.push(rate._id);

  return rate;
};

const cleanup = async () => {
  if (createdRateIds.length > 0) {
    await ShippingRate.deleteMany({
      _id: {
        $in: createdRateIds,
      },
    });
  }

  if (createdProviderIds.length > 0) {
    await CourierProvider.deleteMany({
      _id: {
        $in: createdProviderIds,
      },
    });
  }
};

const run = async () => {
  await mongoose.connect(MONGO_URI);

  console.log('MongoDB connected.');

  try {
    /* =======================================================
     * SETUP
     * ======================================================= */

    logSection('SETUP');

    const existingZone = await ShippingZone.findOne({
      isActive: true,
    }).sort({
      createdAt: 1,
    });

    assert(existingZone, 'At least one active shipping zone is required');

    testZoneId = existingZone!._id.toString();

    const primaryProvider = await createTestProvider('PRIMARY');
    const fallbackProvider = await createTestProvider('FALLBACK');

    primaryProviderId = primaryProvider._id.toString();
    fallbackProviderId = fallbackProvider._id.toString();

    console.log(`Test shipping zone: ${testZoneId}`);
    console.log(`Primary provider: ${primaryProviderId}`);
    console.log(`Fallback provider: ${fallbackProviderId}`);

    logPass('Temporary test providers created');

    /* =======================================================
     * TEST 1
     * DIRECT RATE
     * ======================================================= */

    logSection('TEST 1 — Direct Shipping Rate Match');

    const primaryRate1 = await createTestRate({
      courierProviderId: primaryProviderId,
      shippingZoneId: testZoneId,
      minWeight: 0,
      maxWeight: 1000,
      baseCost: 80,
      codFeePercent: 2,
    });

    const matched100 = await findMatchingShippingRate(primaryProviderId, testZoneId, 100);

    assert(
      matched100._id.toString() === primaryRate1._id.toString(),
      '100g should match 0–1000g rate',
    );

    assert(matched100.baseCost === 80, '100g should have base cost 80');

    logPass('0–1000g direct rate matched correctly');

    /* =======================================================
     * TEST 2
     * EXACT BOUNDARY
     * ======================================================= */

    logSection('TEST 2 — Exact Weight Boundary');

    const primaryRate2 = await createTestRate({
      courierProviderId: primaryProviderId,
      shippingZoneId: testZoneId,
      minWeight: 1000,
      maxWeight: 2000,
      baseCost: 120,
      codFeePercent: 3,
    });

    const matched1000 = await findMatchingShippingRate(primaryProviderId, testZoneId, 1000);

    assert(
      matched1000._id.toString() === primaryRate2._id.toString(),
      'At exactly 1000g, the higher minWeight rate should win',
    );

    assert(matched1000.baseCost === 120, '1000g should use the 1000–2000g rate');

    logPass('Exact boundary behavior is deterministic');

    /* =======================================================
     * TEST 3
     * ADDITIONAL WEIGHT FALLBACK
     * ======================================================= */

    logSection('TEST 3 — Additional Weight Fallback');

    const fallbackRate = await createTestRate({
      courierProviderId: fallbackProviderId,
      shippingZoneId: testZoneId,
      minWeight: 0,
      maxWeight: 1000,
      baseCost: 80,
      additionalWeightStep: 500,
      additionalWeightCost: 20,
      codFeePercent: 0,
    });

    const matched1500 = await findMatchingShippingRate(fallbackProviderId, testZoneId, 1500);

    assert(
      matched1500._id.toString() === fallbackRate._id.toString(),
      '1500g should use additional-weight fallback rate',
    );

    const calculated1500 = await calculateShippingRate({
      courierProviderId: fallbackProviderId,
      shippingZoneId: testZoneId,
      weight: 1500,
      paymentMethod: 'PREPAID',
      codAmount: 0,
    });

    assert(calculated1500.baseCost === 80, 'Fallback base cost should be 80');

    assert(
      calculated1500.additionalWeightCost === 20,
      '1500g should add one additional 500g step = 20',
    );

    assert(calculated1500.totalCourierCost === 100, '1500g total courier cost should be 100');

    logPass('Additional-weight fallback calculation works');

    /* =======================================================
     * TEST 4
     * COD FEE
     * ======================================================= */

    logSection('TEST 4 — COD Fee Calculation');

    const codResult = await calculateShippingRate({
      courierProviderId: primaryProviderId,
      shippingZoneId: testZoneId,
      weight: 1500,
      paymentMethod: 'COD',
      codAmount: 1000,
    });

    /*
     * 1500g uses the 1000–2000g primary rate:
     *
     * Base cost = 120
     * COD fee = 1000 × 3% = 30
     * Total = 150
     */

    assert(codResult.baseCost === 120, 'COD test should use 1000–2000g rate');

    assert(codResult.codFee === 30, 'COD fee should be 30');

    assert(codResult.totalCourierCost === 150, 'Total COD courier cost should be 150');

    logPass('COD fee calculation works');

    /* =======================================================
     * TEST 5
     * OVERLAPPING RANGE REJECTION
     * ======================================================= */

    logSection('TEST 5 — Overlapping Active Range Rejection');

    let overlapRejected = false;

    try {
      await createTestRate({
        courierProviderId: primaryProviderId,
        shippingZoneId: testZoneId,
        minWeight: 500,
        maxWeight: 1500,
        baseCost: 100,
      });
    } catch (error) {
      overlapRejected = true;

      const message = error instanceof Error ? error.message : String(error);

      console.log(`Expected rejection: ${message}`);
    }

    assert(overlapRejected, '500–1500g overlapping active range should be rejected');

    logPass('Overlapping active range rejected correctly');

    /* =======================================================
     * TEST 6
     * INACTIVE RATE
     * ======================================================= */

    logSection('TEST 6 — Inactive Rate Handling');

    const inactiveRate = await ShippingRate.create({
      courierProvider: primaryProviderId,
      shippingZone: testZoneId,
      minWeight: 2000,
      maxWeight: 3000,
      baseCost: 200,
      isActive: false,
    });

    createdRateIds.push(inactiveRate._id);

    /*
     * Primary provider currently has:
     *
     *   0–1000g   active
     *   1000–2000g active
     *   2000–3000g inactive
     *
     * At 2500g there must be no active rate.
     *
     * Therefore findMatchingShippingRate() must throw.
     */

    let inactiveRejected = false;

    try {
      await findMatchingShippingRate(primaryProviderId, testZoneId, 2500);
    } catch (error) {
      inactiveRejected = true;

      const message = error instanceof Error ? error.message : String(error);

      console.log(`Expected rejection: ${message}`);
    }

    assert(inactiveRejected, 'Inactive 2000–3000g rate must not be selected');

    logPass('Inactive rate is correctly ignored');
    /* =======================================================
     * TEST 7
     * AVAILABLE SHIPPING RATES
     * ======================================================= */

    logSection('TEST 7 — Available Shipping Rates');

    /*
     * At 1500g:
     *
     * Primary provider:
     *   1000–2000 direct rate exists.
     *
     * Fallback provider:
     *   0–1000 + additional-weight pricing.
     *
     * A correct implementation should return BOTH
     * applicable courier options.
     */

    const availableRates = await getAvailableShippingRates(testZoneId, 1500);

    const availableProviderIds = availableRates.map((rate) =>
      typeof rate.courierProvider === 'object' &&
      rate.courierProvider !== null &&
      '_id' in rate.courierProvider
        ? String(rate.courierProvider._id)
        : String(rate.courierProvider),
    );

    console.log('Available provider IDs:', availableProviderIds);

    const primaryAvailable = availableProviderIds.includes(primaryProviderId);

    const fallbackAvailable = availableProviderIds.includes(fallbackProviderId);

    assert(primaryAvailable, 'Primary provider direct rate should be available at 1500g');

    /*
     * This assertion intentionally checks the desired production
     * behavior. If it fails, getAvailableShippingRates() has the
     * direct-vs-fallback filtering bug we identified.
     */
    assert(
      fallbackAvailable,
      'Fallback provider should also be available when another courier has a direct rate',
    );

    logPass('Available shipping rates include direct and fallback courier options');

    /* =======================================================
     * FINAL
     * ======================================================= */

    logSection('FINAL RESULT');

    console.log('All Shipping Rate runtime tests passed.');
  } finally {
    await cleanup();

    console.log('\nTemporary test data cleaned up.');
  }
};

run()
  .catch((error) => {
    console.error('\nShipping Rate runtime test FAILED.');

    console.error(error instanceof Error ? error.message : error);

    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    console.log('MongoDB disconnected.');
  });
