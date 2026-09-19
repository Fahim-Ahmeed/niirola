import 'dotenv/config';

import mongoose, { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { Order } from '../models/order.model';
import { ProductVariant } from '../models/product-variant.model';
import { Shipment } from '../models/shipment.model';
import { ShippingRate } from '../models/shipping-rate.model';
import { ShippingZone } from '../models/shipping-zone.model';

import { assignShipmentAutomatically } from '../services/shipping/shipping-assignment/shipping-assignment.service';

import { shippingProviderFactory } from '../services/shipping/shipping-provider.factory';

import type {
  CalculateShippingRatePayload,
  CalculateShippingRateResult,
  CancelShipmentResult,
  CreateShipmentPayload,
  CreateShipmentResult,
  GetShipmentStatusResult,
  NormalizedWebhookEvent,
  ShippingProvider,
  ShippingProviderConfig,
} from '../services/shipping/shipping-provider';

import type { ShipmentStatus } from '../types/shipping.types';

const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL;

if (!MONGODB_URI) {
  throw new Error('MongoDB connection string not found');
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

/*
 * ============================================================
 * TEST DATA
 * ============================================================
 */

const TEST_USER_ID = new Types.ObjectId();

const createdOrderIds: Types.ObjectId[] = [];
const createdShipmentIds: Types.ObjectId[] = [];
const createdRateIds: Types.ObjectId[] = [];

/*
 * ============================================================
 * FAKE SHIPPING PROVIDER
 * ============================================================
 *
 * We do NOT call Pathao's real API.
 *
 * The real assignment service will still execute:
 *
 *   Courier Selection
 *        ↓
 *   Provider Factory
 *        ↓
 *   createShipment()
 *
 * Only the actual external provider call is replaced.
 * ============================================================
 */

const createFakeShippingProvider = (): ShippingProvider => {
  return {
    code: 'PATHAO',

    createShipment: async (payload: CreateShipmentPayload): Promise<CreateShipmentResult> => {
      console.log('\nFake PATHAO createShipment() called.');

      assert(payload.orderId, 'Provider payload should contain orderId');

      assert(
        payload.recipient.name === 'Runtime Test',
        'Provider payload should contain recipient name',
      );

      assert(payload.items.length > 0, 'Provider payload should contain shipment items');

      assert(payload.weight > 0, 'Provider payload should contain positive weight');

      return {
        success: true,

        providerCode: 'PATHAO',

        shipmentId: `TEST-SHIPMENT-${Date.now()}`,

        consignmentId: `TEST-CONSIGNMENT-${Date.now()}`,

        trackingNumber: `TEST-TRACK-${Date.now()}`,

        trackingUrl: 'https://example.test/tracking',

        shippingCost: 80,

        estimatedDeliveryDays: '1-2',

        rawResponse: {
          test: true,
          source: 'shipping-assignment.runtime-test',
          payload,
        },

        message: 'Fake shipment created successfully',
      };
    },

    getShipmentStatus: async (_identifier: string): Promise<GetShipmentStatusResult> => {
      return {
        success: true,

        providerCode: 'PATHAO',

        status: 'CREATED',

        providerStatus: 'Test',

        timestamp: new Date(),

        rawResponse: {
          test: true,
        },
      };
    },

    cancelShipment: async (_identifier: string): Promise<CancelShipmentResult> => {
      return {
        success: true,

        providerCode: 'PATHAO',

        message: 'Fake shipment cancelled successfully',

        rawResponse: {
          test: true,
        },
      };
    },

    calculateRate: async (
      _payload: CalculateShippingRatePayload,
    ): Promise<CalculateShippingRateResult> => {
      return {
        success: true,

        providerCode: 'PATHAO',

        deliveryCharge: 80,

        codFee: 0,

        additionalFee: 0,

        totalCost: 80,

        estimatedDeliveryDays: '1-2',

        currency: 'BDT',

        rawResponse: {
          test: true,
        },
      };
    },

    normalizeStatus: (_providerStatus: string): ShipmentStatus => {
      return 'CREATED';
    },

    verifyWebhook: async (
      _payload: unknown,
      _headers: Record<string, string | string[] | undefined>,
    ): Promise<NormalizedWebhookEvent> => {
      return {
        providerCode: 'PATHAO',

        status: 'CREATED',

        providerStatus: 'Test',

        timestamp: new Date(),
      };
    },
  };
};

/*
 * ============================================================
 * TEST ORDER FACTORY
 * ============================================================
 *
 * Uses REAL:
 *
 * - ProductVariant
 * - ShippingZone
 * - ShippingRate
 * - CourierProvider
 *
 * Only the test Order itself is temporary.
 *
 * The test first finds a real product variant and uses its
 * actual weight to find an applicable PATHAO shipping rate.
 *
 * If no applicable active PATHAO rate exists, a temporary
 * rate is created that explicitly covers the test parcel.
 * ============================================================
 */

const createTestOrder = async () => {
  /*
   * ----------------------------------------------------------
   * 1. Find active PATHAO provider
   * ----------------------------------------------------------
   */

  const provider = await CourierProvider.findOne({
    code: 'PATHAO',

    isActive: true,

    supportsTracking: true,
  });

  assert(provider, 'An active PATHAO courier provider with tracking support is required');

  /*
   * ----------------------------------------------------------
   * 2. Find a real active product variant
   * ----------------------------------------------------------
   */

  const variant = await ProductVariant.findOne({
    isActive: true,

    weight: {
      $gt: 0,
    },
  })
    .sort({
      createdAt: -1,
    })
    .lean();

  assert(variant, 'At least one active product variant with positive weight is required');

  const packageWeight = variant.weight;

  console.log('\nTest parcel weight:', packageWeight);

  /*
   * ----------------------------------------------------------
   * 3. Find an active shipping zone
   * ----------------------------------------------------------
   */

  const shippingZoneForTest = await ShippingZone.findOne({
    isActive: true,
  }).sort({
    createdAt: 1,
  });

  assert(shippingZoneForTest, 'At least one active shipping zone is required');

  /*
   * ----------------------------------------------------------
   * 4. Find an applicable PATHAO rate
   * ----------------------------------------------------------
   */

  let rate = await ShippingRate.findOne({
    courierProvider: provider._id,

    shippingZone: shippingZoneForTest._id,

    isActive: true,

    minWeight: {
      $lte: packageWeight,
    },

    maxWeight: {
      $gte: packageWeight,
    },
  })
    .sort({
      minWeight: -1,
    })
    .lean();

  /*
   * ----------------------------------------------------------
   * 5. Create temporary rate when no applicable rate exists
   * ----------------------------------------------------------
   */

  if (!rate) {
    const temporaryMaxWeight = Math.max(5, Math.ceil(packageWeight));

    const temporaryRate = await ShippingRate.create({
      courierProvider: provider._id,

      shippingZone: shippingZoneForTest._id,

      minWeight: 0,

      maxWeight: temporaryMaxWeight,

      baseCost: 80,

      codFeePercent: 0,

      isActive: true,
    });

    createdRateIds.push(temporaryRate._id);

    rate = temporaryRate.toObject();

    console.log('\nTemporary PATHAO shipping rate created:', temporaryRate._id.toString());

    console.log(
      'Temporary rate weight range:',
      `${temporaryRate.minWeight}kg - ${temporaryRate.maxWeight}kg`,
    );
  }

  /*
   * ----------------------------------------------------------
   * 6. Verify selected rate actually covers parcel
   * ----------------------------------------------------------
   */

  assert(
    packageWeight >= rate.minWeight && packageWeight <= rate.maxWeight,
    'Selected shipping rate must cover the actual parcel weight',
  );

  /*
   * ----------------------------------------------------------
   * 7. Verify shipping zone is active
   * ----------------------------------------------------------
   */

  const shippingZone = await ShippingZone.findOne({
    _id: rate.shippingZone,

    isActive: true,
  });

  assert(shippingZone, 'The shipping rate must reference an active shipping zone');

  /*
   * ----------------------------------------------------------
   * 8. Create current-model-shaped test order
   * ----------------------------------------------------------
   */

  const totalAmount = 1000;

  const order = await Order.create({
    user: TEST_USER_ID,

    items: [
      {
        type: 'PRODUCT',

        product: variant.product,

        variant: variant._id,

        name: 'Runtime Test Product',

        sku: `TEST-SKU-${Date.now()}`,

        price: totalAmount,

        quantity: 1,

        components: [],
      },
    ],

    shippingAddress: {
      firstName: 'Runtime',

      lastName: 'Test',

      email: 'runtime-test@niirola.local',

      phone: '01700000000',

      division: new Types.ObjectId(),

      district: new Types.ObjectId(),

      upazila: new Types.ObjectId(),

      area: undefined,

      divisionName: 'Dhaka',

      districtName: 'Dhaka',

      upazilaName: 'Dhanmondi',

      areaName: undefined,

      addressLine: 'Runtime Test Address',

      postalCode: '1205',
    },

    shippingZone: shippingZone._id,

    shippingPolicy: {
      type: 'STANDARD',

      customerCharge: 0,

      reason: 'STANDARD_RATE',
    },

    customerShippingCharge: 0,

    subtotal: totalAmount,

    discountAmount: 0,

    totalAmount,

    paymentMethod: 'SSLCOMMERZ',

    advanceAmount: totalAmount,

    paidAmount: totalAmount,

    codAmount: 0,

    status: 'confirmed',

    risk: {
      level: 'LOW',

      score: 0,

      status: 'PENDING',

      reasons: [],
    },

    trackingHistory: [
      {
        status: 'pending',

        note: 'Runtime shipping assignment test order created.',

        timestamp: new Date(),

        source: 'SYSTEM',
      },

      {
        status: 'confirmed',

        note: 'Runtime shipping assignment test order confirmed.',

        timestamp: new Date(),

        source: 'SYSTEM',
      },
    ],
  });

  createdOrderIds.push(order._id);

  return {
    order,

    provider,

    rate,

    shippingZone,

    variant,

    packageWeight,
  };
};

/*
 * ============================================================
 * TEST RUNNER
 * ============================================================
 */

const run = async () => {
  await mongoose.connect(MONGODB_URI);

  console.log('MongoDB connected.');

  /*
   * Preserve the original factory method.
   */

  const originalGetProvider = shippingProviderFactory.getProvider.bind(shippingProviderFactory);

  try {
    /*
     * ========================================================
     * TEST 1
     * ========================================================
     */

    console.log('\n========================================');
    console.log('TEST 1 — Automatic Shipping Assignment');
    console.log('========================================');

    const { order, provider, rate, shippingZone, variant, packageWeight } = await createTestOrder();

    console.log('\nTest order created:', order._id.toString());

    console.log('Product variant:', variant._id.toString());

    console.log('Package weight:', `${packageWeight}kg`);

    console.log('Shipping zone:', shippingZone._id.toString());

    console.log('Courier provider:', provider._id.toString());

    console.log('Shipping rate:', rate._id.toString());

    console.log('Shipping rate range:', `${rate.minWeight}kg - ${rate.maxWeight}kg`);

    /*
     * Replace only the factory resolution for this test.
     *
     * IMPORTANT:
     * The production factory now requires:
     *
     *   providerCode
     *   providerConfig
     *
     * Therefore the test must preserve and forward both
     * arguments for non-PATHAO providers.
     */

    const fakeProvider = createFakeShippingProvider();

    shippingProviderFactory.getProvider = (providerCode, config: ShippingProviderConfig) => {
      if (providerCode === 'PATHAO') {
        return fakeProvider;
      }

      return originalGetProvider(providerCode, config);
    };

    /*
     * Run the REAL assignment service.
     */

    const result = await assignShipmentAutomatically(order._id.toString());

    /*
     * Register shipment for cleanup immediately.
     */

    createdShipmentIds.push(result.shipment._id);

    /*
     * --------------------------------------------------------
     * Verify assignment result
     * --------------------------------------------------------
     */

    assert(result.providerResponse.success === true, 'Provider booking should succeed');

    assert(
      result.courier.courierProvider.code === 'PATHAO',
      'AUTO assignment should select PATHAO',
    );

    assert(result.shipment.status === 'created', 'Shipment should become created');

    assert(result.shipment.trackingNumber, 'Shipment should contain tracking number');

    assert(result.shipment.courierReference, 'Shipment should contain courier reference');

    assert(result.order.status === 'processing', 'Order should become processing');

    /*
     * --------------------------------------------------------
     * Verify database state
     * --------------------------------------------------------
     */

    const savedShipment = await Shipment.findById(result.shipment._id);

    const persistedOrder = await Order.findById(order._id);

    assert(savedShipment, 'Shipment should exist in database');

    assert(savedShipment.status === 'created', 'Database shipment status should be created');

    assert(
      savedShipment.courierProvider.toString() === provider._id.toString(),
      'Shipment should reference selected courier provider',
    );

    assert(
      savedShipment.shippingRate?.toString() === rate._id.toString(),
      'Shipment should reference selected shipping rate',
    );

    assert(
      savedShipment.trackingNumber === result.providerResponse.trackingNumber,
      'Tracking number should be persisted',
    );

    assert(
      savedShipment.courierReference === result.providerResponse.consignmentId,
      'Courier reference should be persisted',
    );

    const createdEvent = savedShipment.trackingHistory.find(
      (event: { status: string }) => event.status === 'created',
    );

    assert(createdEvent, 'Shipment should contain CREATED tracking event');

    assert(persistedOrder, 'Order should exist in database');

    assert(persistedOrder.status === 'processing', 'Database order status should be processing');

    const processingEvent = persistedOrder.trackingHistory.find(
      (event: { status: string }) => event.status === 'processing',
    );

    assert(processingEvent, 'Order should contain processing tracking event');

    assert(processingEvent.source === 'SYSTEM', 'Processing event should come from SYSTEM');

    console.log('\nSelected courier:', result.courier.courierProvider.code);

    console.log('Shipment status:', savedShipment.status);

    console.log('Tracking number:', savedShipment.trackingNumber);

    console.log('Courier reference:', savedShipment.courierReference);

    console.log('Order status:', persistedOrder.status);

    console.log('\nPASS: Automatic shipping assignment completed successfully');

    /*
     * ========================================================
     * TEST 2
     * ========================================================
     */

    console.log('\n========================================');
    console.log('TEST 2 — Duplicate Shipment Protection');
    console.log('========================================');

    try {
      await assignShipmentAutomatically(order._id.toString());

      throw new Error('Expected duplicate shipment assignment to fail');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      assert(
        message.includes('SHIPMENT_ALREADY_EXISTS'),
        `Expected duplicate shipment error, received "${message}"`,
      );

      console.log(`Expected rejection: ${message}`);
    }

    console.log('PASS: Duplicate shipment assignment was blocked');

    /*
     * ========================================================
     * FINAL RESULT
     * ========================================================
     */

    console.log('\n========================================');
    console.log('FINAL RESULT');
    console.log('========================================');

    console.log('All Shipping Assignment runtime integration tests passed.');
  } finally {
    /*
     * ========================================================
     * RESTORE FACTORY
     * ========================================================
     */

    shippingProviderFactory.getProvider = originalGetProvider;

    /*
     * ========================================================
     * CLEANUP
     * ========================================================
     */

    if (createdShipmentIds.length > 0) {
      await Shipment.deleteMany({
        _id: {
          $in: createdShipmentIds,
        },
      });
    }

    if (createdOrderIds.length > 0) {
      await Order.deleteMany({
        _id: {
          $in: createdOrderIds,
        },
      });
    }

    if (createdRateIds.length > 0) {
      await ShippingRate.deleteMany({
        _id: {
          $in: createdRateIds,
        },
      });
    }

    console.log('\nTemporary shipping assignment test data cleaned up.');

    await mongoose.disconnect();

    console.log('MongoDB disconnected.');
  }
};

run().catch((error) => {
  console.error('\nShipping Assignment runtime test FAILED.');

  console.error(error instanceof Error ? (error.stack ?? error.message) : error);

  process.exitCode = 1;
});
