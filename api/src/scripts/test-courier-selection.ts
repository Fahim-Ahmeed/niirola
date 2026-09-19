import 'dotenv/config';

import mongoose, { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { ShippingRate } from '../models/shipping-rate.model';
import { ShippingZone } from '../models/shipping-zone.model';

import { getEligibleCouriers, selectCourier } from '../services/courier-selection.service';

const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL;

if (!MONGODB_URI) {
  throw new Error('MongoDB connection string not found');
}

const assert = (condition: unknown, message: string) => {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
};

const expectError = async (callback: () => Promise<unknown>, expectedMessage: string) => {
  try {
    await callback();

    throw new Error(`Expected error "${expectedMessage}" but no error was thrown`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (!message.includes(expectedMessage)) {
      throw new Error(`Expected error containing "${expectedMessage}", received "${message}"`);
    }

    console.log(`Expected rejection: ${message}`);
  }
};

const createdProviderIds: Types.ObjectId[] = [];
const createdRateIds: Types.ObjectId[] = [];

const run = async () => {
  await mongoose.connect(MONGODB_URI);

  console.log('MongoDB connected.');

  try {
    console.log('\n========================================');
    console.log('SETUP');
    console.log('========================================');

    const shippingZone = await ShippingZone.findOne({
      isActive: true,
    })
      .select('_id name type')
      .lean();

    assert(shippingZone, 'No active shipping zone found');

    console.log('Test shipping zone:', shippingZone._id.toString());

    /**
     * Provider A:
     * - Lowest cost in normal direct scenario
     * - Priority 2
     * - Supports COD
     */
    const providerA = await CourierProvider.create({
      name: `Test Courier A ${Date.now()}`,
      code: `TEST_A_${Date.now()}`,
      supportsCOD: true,
      supportsTracking: true,
      supportsWebhook: true,
      priority: 2,
      isActive: true,
    });

    createdProviderIds.push(providerA._id);

    /**
     * Provider B:
     * - Higher direct cost
     * - Priority 1
     * - Supports COD
     *
     * Priority should only win when costs are equal.
     */
    const providerB = await CourierProvider.create({
      name: `Test Courier B ${Date.now()}`,
      code: `TEST_B_${Date.now()}`,
      supportsCOD: true,
      supportsTracking: true,
      supportsWebhook: true,
      priority: 1,
      isActive: true,
    });

    createdProviderIds.push(providerB._id);

    /**
     * Provider C:
     * - Does not support COD
     */
    const providerC = await CourierProvider.create({
      name: `Test Courier C ${Date.now()}`,
      code: `TEST_C_${Date.now()}`,
      supportsCOD: false,
      supportsTracking: true,
      supportsWebhook: false,
      priority: 0,
      isActive: true,
    });

    createdProviderIds.push(providerC._id);

    /**
     * Provider D:
     * - Inactive provider
     */
    const providerD = await CourierProvider.create({
      name: `Test Courier D ${Date.now()}`,
      code: `TEST_D_${Date.now()}`,
      supportsCOD: true,
      supportsTracking: true,
      supportsWebhook: true,
      priority: 0,
      isActive: false,
    });

    createdProviderIds.push(providerD._id);

    console.log('Provider A:', providerA._id.toString());
    console.log('Provider B:', providerB._id.toString());
    console.log('Provider C:', providerC._id.toString());
    console.log('Provider D:', providerD._id.toString());

    /**
     * TEST RATE SETUP
     *
     * Provider A:
     * 0–1000g = 100
     *
     * Provider B:
     * 0–1000g = 120
     *
     * Provider C:
     * 0–1000g = 80
     *
     * Provider D:
     * 0–1000g = 50
     *
     * Provider A fallback:
     * 0–1000g base 110
     * +500g = 20
     *
     * Note:
     * We use different courier providers so there is
     * no active overlapping range within the same courier.
     */

    const rates = await ShippingRate.insertMany([
      {
        courierProvider: providerA._id,
        shippingZone: shippingZone._id,
        minWeight: 0,
        maxWeight: 1000,
        baseCost: 100,
        codFeePercent: 3,
        isActive: true,
      },

      {
        courierProvider: providerB._id,
        shippingZone: shippingZone._id,
        minWeight: 0,
        maxWeight: 1000,
        baseCost: 120,
        codFeePercent: 3,
        isActive: true,
      },

      {
        courierProvider: providerC._id,
        shippingZone: shippingZone._id,
        minWeight: 0,
        maxWeight: 1000,
        baseCost: 130,
        codFeePercent: 3,
        isActive: true,
      },

      {
        courierProvider: providerD._id,
        shippingZone: shippingZone._id,
        minWeight: 0,
        maxWeight: 1000,
        baseCost: 50,
        codFeePercent: 3,
        isActive: true,
      },
    ]);

    createdRateIds.push(...rates.map((rate) => rate._id));

    console.log('PASS: Temporary providers and direct rates created');

    console.log('\n========================================');
    console.log('TEST 1 — Direct Courier Selection');
    console.log('========================================');

    const directSelection = await selectCourier({
      shippingZoneId: shippingZone._id.toString(),
      weight: 500,
      paymentMethod: 'PREPAID',
    });

    assert(
      directSelection.courierProvider.id.toString() === providerA._id.toString(),
      'Lowest-cost active courier should be selected',
    );

    assert(
      directSelection.shippingRate.calculatedCost === 100,
      'Direct rate should calculate base courier cost',
    );

    console.log('PASS: Lowest-cost direct courier selected');

    console.log('\n========================================');
    console.log('TEST 2 — Eligible Courier List');
    console.log('========================================');

    const eligibleDirectCouriers = await getEligibleCouriers({
      shippingZoneId: shippingZone._id.toString(),
      weight: 500,
      paymentMethod: 'PREPAID',
    });

    const eligibleDirectProviderIds = eligibleDirectCouriers.map((courier) =>
      courier.courierProvider.id.toString(),
    );

    assert(
      eligibleDirectProviderIds.includes(providerA._id.toString()),
      'Provider A should be eligible',
    );

    assert(
      eligibleDirectProviderIds.includes(providerB._id.toString()),
      'Provider B should be eligible',
    );

    assert(
      eligibleDirectProviderIds.includes(providerC._id.toString()),
      'Provider C should be eligible for prepaid',
    );

    assert(
      !eligibleDirectProviderIds.includes(providerD._id.toString()),
      'Inactive provider should not be eligible',
    );

    console.log('PASS: Active courier filtering works correctly');

    console.log('\n========================================');
    console.log('TEST 3 — COD Courier Filtering');
    console.log('========================================');

    const codCouriers = await getEligibleCouriers({
      shippingZoneId: shippingZone._id.toString(),
      weight: 500,
      paymentMethod: 'COD',
      codAmount: 1000,
    });

    const codProviderIds = codCouriers.map((courier) => courier.courierProvider.id.toString());

    assert(
      codProviderIds.includes(providerA._id.toString()),
      'COD-supported Provider A should be eligible',
    );

    assert(
      codProviderIds.includes(providerB._id.toString()),
      'COD-supported Provider B should be eligible',
    );

    assert(
      !codProviderIds.includes(providerC._id.toString()),
      'COD-unsupported Provider C must be excluded',
    );

    console.log('PASS: COD courier capability filtering works');

    console.log('\n========================================');
    console.log('TEST 4 — COD Fee Calculation');
    console.log('========================================');

    const codSelection = await selectCourier({
      shippingZoneId: shippingZone._id.toString(),
      weight: 500,
      paymentMethod: 'COD',
      codAmount: 1000,
    });

    /**
     * Provider A:
     * base = 100
     * COD fee = 1000 × 3% = 30
     * total = 130
     */
    assert(
      codSelection.shippingRate.calculatedCost === 130,
      'COD fee should be included in courier operational cost',
    );

    assert(
      codSelection.courierProvider.id.toString() === providerA._id.toString(),
      'Provider A should remain cheapest after COD fee',
    );

    console.log('PASS: COD fee included correctly');

    console.log('\n========================================');
    console.log('TEST 5 — Priority Tie-Breaker');
    console.log('========================================');

    /**
     * Make Provider A and Provider B have the same
     * calculated cost.
     *
     * Provider A priority = 2
     * Provider B priority = 1
     *
     * Provider B must win.
     */
    await ShippingRate.updateOne(
      {
        _id: rates[1]._id,
      },
      {
        $set: {
          baseCost: 100,
        },
      },
    );

    const prioritySelection = await selectCourier({
      shippingZoneId: shippingZone._id.toString(),
      weight: 500,
      paymentMethod: 'PREPAID',
    });

    assert(
      prioritySelection.courierProvider.id.toString() === providerB._id.toString(),
      'Lower priority number should win equal-cost selection',
    );

    console.log('PASS: Courier priority tie-breaker works');

    console.log('\n========================================');
    console.log('TEST 6 — Additional Weight Fallback');
    console.log('========================================');

    /**
     * Disable Provider A direct rate.
     *
     * Then create:
     * 0–1000g base = 110
     * additional step = 500g
     * additional cost = 20
     *
     * At 1500g:
     *
     * 110 + 20 = 130
     */
    await ShippingRate.updateOne(
      {
        _id: rates[0]._id,
      },
      {
        $set: {
          isActive: false,
        },
      },
    );

    const fallbackRate = await ShippingRate.create({
      courierProvider: providerA._id,
      shippingZone: shippingZone._id,
      minWeight: 0,
      maxWeight: 1000,
      baseCost: 110,
      additionalWeightStep: 500,
      additionalWeightCost: 20,
      codFeePercent: 0,
      isActive: true,
    });

    createdRateIds.push(fallbackRate._id);

    const fallbackCouriers = await getEligibleCouriers({
      shippingZoneId: shippingZone._id.toString(),
      weight: 1500,
      paymentMethod: 'PREPAID',
    });

    const fallbackCourier = fallbackCouriers.find(
      (courier) => courier.courierProvider.id.toString() === providerA._id.toString(),
    );

    assert(fallbackCourier, 'Courier with additional-weight fallback should be eligible');

    assert(
      fallbackCourier!.shippingRate.calculatedCost === 130,
      'Additional-weight fallback should calculate 110 + 20 = 130',
    );

    console.log('PASS: Additional-weight fallback works in courier selection');

    console.log('\n========================================');
    console.log('TEST 7 — Direct Rate Preferred Over Fallback');
    console.log('========================================');

    /**
     * Restore Provider A direct rate.
     *
     * Provider A then has:
     * direct: 100
     * fallback: 110 + additional pricing
     *
     * At 500g the direct rate must be selected.
     */
    await ShippingRate.updateOne(
      {
        _id: rates[0]._id,
      },
      {
        $set: {
          isActive: true,
        },
      },
    );

    const directPreferredCouriers = await getEligibleCouriers({
      shippingZoneId: shippingZone._id.toString(),
      weight: 500,
      paymentMethod: 'PREPAID',
    });

    const providerARates = directPreferredCouriers.filter(
      (courier) => courier.courierProvider.id.toString() === providerA._id.toString(),
    );

    assert(providerARates.length === 1, 'Only one applicable rate should be selected per courier');

    assert(
      providerARates[0].shippingRate.calculatedCost === 100,
      'Direct rate should be preferred over fallback rate',
    );

    console.log('PASS: Direct rate is preferred over fallback');

    console.log('\n========================================');
    console.log('TEST 8 — Invalid PREPAID COD Amount');
    console.log('========================================');

    await expectError(
      () =>
        selectCourier({
          shippingZoneId: shippingZone._id.toString(),
          weight: 500,
          paymentMethod: 'PREPAID',
          codAmount: 100,
        }),
      'COD amount must be 0 for prepaid orders',
    );

    console.log('PASS: Invalid prepaid COD amount rejected');

    console.log('\n========================================');
    console.log('TEST 9 — Invalid COD Amount');
    console.log('========================================');

    await expectError(
      () =>
        selectCourier({
          shippingZoneId: shippingZone._id.toString(),
          weight: 500,
          paymentMethod: 'COD',
          codAmount: 0,
        }),
      'COD amount must be greater than 0',
    );

    console.log('PASS: Invalid COD amount rejected');

    console.log('\n========================================');
    console.log('TEST 10 — No Eligible Courier');
    console.log('========================================');

    /**
     * Temporarily deactivate all test rates.
     */
    await ShippingRate.updateMany(
      {
        _id: {
          $in: createdRateIds,
        },
      },
      {
        $set: {
          isActive: false,
        },
      },
    );

    await expectError(
      () =>
        selectCourier({
          shippingZoneId: shippingZone._id.toString(),
          weight: 500,
          paymentMethod: 'PREPAID',
        }),
      'No eligible courier provider found for this shipment',
    );

    console.log('PASS: No eligible courier handled correctly');

    console.log('\n========================================');
    console.log('FINAL RESULT');
    console.log('========================================');

    console.log('All Courier Selection runtime tests passed.');
  } finally {
    await ShippingRate.deleteMany({
      _id: {
        $in: createdRateIds,
      },
    });

    await CourierProvider.deleteMany({
      _id: {
        $in: createdProviderIds,
      },
    });

    console.log('\nTemporary test data cleaned up.');

    await mongoose.disconnect();

    console.log('MongoDB disconnected.');
  }
};

run().catch((error) => {
  console.error('\nCourier Selection runtime test FAILED.');

  console.error(error instanceof Error ? error.message : error);

  process.exitCode = 1;
});
