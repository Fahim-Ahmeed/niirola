
import 'dotenv/config';

import mongoose, { Types } from 'mongoose';

import { Order } from '../models/order.model';
import { ProductVariant } from '../models/product-variant.model';
import { Product } from '../models/product.model';
import { CourierProvider } from '../models/courier-provider.model';
import { ShippingRate } from '../models/shipping-rate.model';
import { ShippingZone } from '../models/shipping-zone.model';
import { Shipment } from '../models/shipment.model';

import {
  createShipment,
  deleteShipment,
  getShipmentById,
  updateShipment,
  updateShipmentStatus,
  updateShipmentTrackingNumber,
} from '../services/shipment.service';

import { getEligibleCouriers } from '../services/courier-selection.service';
import { shippingProviderFactory } from '../services/shipping/shipping-provider.factory';
import { FakePathaoAdapter } from '../services/shipping/providers/pathao/fake-pathao.adapter';
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not configured');
}
shippingProviderFactory.setTestProviderOverride(
  'PATHAO',
  new FakePathaoAdapter(),
);
const TEST_PREFIX = 'SHIPMENT_TEST_';

const assert = (condition: unknown, message: string): void => {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
};

const expectError = async (
  operation: () => Promise<unknown>,
  expectedMessage: string,
): Promise<void> => {
  let operationFailed = false;

  try {
    await operation();
  } catch (error) {
    operationFailed = true;

    if (!(error instanceof Error)) {
      throw error;
    }

    if (!error.message.includes(expectedMessage)) {
      throw new Error(
        `Expected error containing "${expectedMessage}", received "${error.message}"`,
      );
    }

    console.log(`Expected rejection: ${error.message}`);
  }

  if (!operationFailed) {
    throw new Error(
      `Expected error "${expectedMessage}", but operation succeeded`,
    );
  }
};

const connectDatabase = async (): Promise<void> => {
  await mongoose.connect(MONGODB_URI);
};

const disconnectDatabase = async (): Promise<void> => {
  shippingProviderFactory.clearAllTestProviderOverrides();
  await mongoose.disconnect();
};

const cleanup = async (ids: {
  orderIds: Types.ObjectId[];
  productId?: Types.ObjectId;
  variantId?: Types.ObjectId;
  providerIds?: Types.ObjectId[];
  rateIds?: Types.ObjectId[];
}): Promise<void> =>  {
  if (ids.orderIds?.length) {
  await Order.deleteMany({
    _id: { $in: ids.orderIds },
  });
}

  if (ids.variantId) {
    await ProductVariant.deleteOne({ _id: ids.variantId });
  }

  if (ids.productId) {
    await Product.deleteOne({ _id: ids.productId });
  }

  if (ids.rateIds?.length) {
    await ShippingRate.deleteMany({
      _id: { $in: ids.rateIds },
    });
  }

  if (ids.providerIds?.length) {
    await CourierProvider.deleteMany({
      _id: { $in: ids.providerIds },
    });
  }
};

const run = async (): Promise<void> => {
 const createdIds: {
  orderIds: Types.ObjectId[];
  productId?: Types.ObjectId;
  variantId?: Types.ObjectId;
  providerIds: Types.ObjectId[];
  rateIds: Types.ObjectId[];
} = {
  orderIds: [],
  providerIds: [],
  rateIds: [],
};

  let shipmentId: Types.ObjectId | undefined;

  try {
    await connectDatabase();

    console.log('\n========================================');
    console.log('SHIPMENT RUNTIME TEST');
    console.log('========================================\n');

    /**
     * ---------------------------------------------------------
     * TEST DATA
     * ---------------------------------------------------------
     */

    const shippingZone = await ShippingZone.findOne({
      type: 'INSIDE_DHAKA',
      isActive: true,
    });

    if (!shippingZone) {
      throw new Error(
        'No active INSIDE_DHAKA shipping zone found for shipment test',
      );
    }

    const shippingZoneId = shippingZone._id as Types.ObjectId;

    console.log(`Using shipping zone: ${shippingZoneId}`);

 const provider = await CourierProvider.create({
  name: `${TEST_PREFIX}Provider`,
  code: `${TEST_PREFIX}PROVIDER_${Date.now()}`,
  description: 'Temporary provider for shipment runtime tests',
  supportsCOD: true,
  supportsTracking: true,
  supportsWebhook: false,
  priority: 1,
  isActive: true,
  autoAssignmentEnabled: true,
  apiConfig: { environment: 'sandbox' },
});

    const providerId = provider._id as Types.ObjectId;

    const inactiveProvider = await CourierProvider.create({
      name: `${TEST_PREFIX}InactiveProvider`,
      code: `${TEST_PREFIX}INACTIVE_${Date.now()}`,
      description: 'Temporary inactive provider',
      supportsCOD: true,
      supportsTracking: true,
      supportsWebhook: false,
      priority: 2,
      isActive: false,
      autoAssignmentEnabled: true,
      apiConfig: {
        environment: 'sandbox',
      },
    });

    const inactiveProviderId = inactiveProvider._id as Types.ObjectId;

    const secondProvider = await CourierProvider.create({
      name: `${TEST_PREFIX}SecondProvider`,
      code: `${TEST_PREFIX}SECOND_${Date.now()}`,
      description: 'Temporary second provider',
      supportsCOD: true,
      supportsTracking: true,
      supportsWebhook: false,
      priority: 3,
      isActive: true,
      autoAssignmentEnabled: true,
      apiConfig: {
        environment: 'sandbox',
      },
    });

    const secondProviderId = secondProvider._id as Types.ObjectId;

    createdIds.providerIds.push(
      providerId,
      inactiveProviderId,
      secondProviderId,
    );
const rate = await ShippingRate.create({
  courierProvider: providerId,
  shippingZone: shippingZoneId,
  minWeight: 1,
  maxWeight: 1000,
  baseCost: 100,
  codFeePercent: 3,
  isActive: true,
});
    const rateId = rate._id as Types.ObjectId;

const secondProviderRate = await ShippingRate.create({ courierProvider: secondProviderId, shippingZone: shippingZoneId, minWeight: 1, maxWeight: 1000, baseCost: 120, codFeePercent: 3, isActive: true, });

    const secondProviderRateId =
      secondProviderRate._id as Types.ObjectId;

    createdIds.rateIds.push(rateId, secondProviderRateId);

    const product = await Product.create({
      name: `${TEST_PREFIX}Product`,
      slug: `${TEST_PREFIX.toLowerCase()}product-${Date.now()}`,
      shortDescription: 'Shipment runtime test product',
      description: 'Shipment runtime test product',
      status: 'active',
      condition: 'new',
      initialSoldCount: 0,
      rating: {
        average: 0,
        count: 0,
      },
    });

    const productId = product._id as Types.ObjectId;
    createdIds.productId = productId;

    const variant = await ProductVariant.create({
      product: productId,
      sku: `${TEST_PREFIX}SKU_${Date.now()}`,
      price: 1000,
      buyingPrice: 500,
      stockQuantity: 20,
      lowStockThreshold: 2,
      unitName: 'piece',
      weight: 500,
      isActive: true,
    });

    const variantId = variant._id as Types.ObjectId;
    createdIds.variantId = variantId;

    /**
     * IMPORTANT:
     * shippingPolicy is an embedded snapshot in the current
     * Order model. It is NOT an ObjectId reference.
     */
    const shippingPolicySnapshot = {
      type: 'STANDARD' as const,
      customerCharge: 100,
      reason: 'STANDARD_RATE' as const,
    };

    const order = await Order.create({
      user: new Types.ObjectId(),

      items: [
        {
          type: 'PRODUCT',
          product: productId,
          variant: variantId,
          name: product.name ?? `${TEST_PREFIX}Product`,
          sku: variant.sku,
          price: 1000,
          quantity: 1,
          weight: 500,
          components: [],
        },
      ],

      shippingAddress: {
        firstName: 'Shipment',
        lastName: 'Test',
        email: 'shipment-test@example.com',
        phone: '01700000000',

        division: new Types.ObjectId(),
        district: new Types.ObjectId(),
        upazila: new Types.ObjectId(),

        divisionName: 'Dhaka',
        districtName: 'Dhaka',
        upazilaName: 'Dhanmondi',
        areaName: 'Dhanmondi',

        parentLocationName: 'Dhanmondi',
        parentLocationType: 'UPAZILA',
        parentLocation: new Types.ObjectId(),

        addressLine: 'Shipment runtime test address',
        postalCode: '1209',
      },

      shippingZone: shippingZoneId,

      shippingPolicy: shippingPolicySnapshot,

      customerShippingCharge: 100,

      subtotal: 1000,
      discountAmount: 0,
      totalAmount: 1100,

      totalWeight: 500,

      paymentMethod: 'COD',
      advanceAmount: 0,
      paidAmount: 0,
      codAmount: 1100,

      estimatedDelivery: {
        minDays: 2,
        maxDays: 3,
      },

      status: 'confirmed',

      trackingHistory: [],
    });

    const orderId = order._id as Types.ObjectId;
    createdIds.orderIds.push(orderId);

    /**
     * ---------------------------------------------------------
     * DETERMINE ACTUAL COURIER SELECTION
     * ---------------------------------------------------------
     *
     * createShipment() does not accept courierProviderId or
     * shippingRateId. The production service selects the
     * eligible courier automatically.
     *
     * Therefore the test must assert against the same selection
     * logic instead of assuming our temporary provider wins.
     */

    const eligibleCouriers = await getEligibleCouriers({
      shippingZoneId: shippingZoneId.toString(),
      weight: 500,
      paymentMethod: 'COD',
      codAmount: order.codAmount,
    });

    if (!eligibleCouriers.length) {
      throw new Error('No eligible courier found for shipment test');
    }

    const selectedCourier = eligibleCouriers[0];

    const selectedProviderId =
      selectedCourier.courierProvider.id as Types.ObjectId;

    const selectedRateId =
      selectedCourier.shippingRate.id as Types.ObjectId;

    console.log(`Using order: ${orderId}`);

    console.log('Eligible couriers:');
    console.table(
      eligibleCouriers.map((item) => ({
        provider: item.courierProvider.code,
        providerId: item.courierProvider.id.toString(),
        rateId: item.shippingRate.id.toString(),
        cost: item.shippingRate.calculatedCost,
        priority: item.courierProvider.priority,
      })),
    );

    console.log('Selected courier:', {
      provider: selectedCourier.courierProvider.code,
      providerId: selectedProviderId.toString(),
      rateId: selectedRateId.toString(),
      cost: selectedCourier.shippingRate.calculatedCost,
    });

    /**
     * ---------------------------------------------------------
     * TEST 1
     * Shipment creation
     * ---------------------------------------------------------
     */

    console.log('\nTEST 1 — Shipment Creation');

    const createdShipment = await createShipment({
      orderId: orderId.toString(),
      packageWeight: 500,
      packageCount: 1,
    });

    shipmentId = createdShipment._id as Types.ObjectId;

    assert(
      createdShipment.status === 'created',
      'Shipment should become created after successful courier booking',
    );

    assert(
      createdShipment.order.toString() === orderId.toString(),
      'Shipment should reference correct order',
    );

    assert(
      createdShipment.courierProvider.toString() ===
        selectedProviderId.toString(),
      'Shipment should reference the courier selected by courier-selection service',
    );

    assert(
      createdShipment.shippingRate?.toString() ===
        selectedRateId.toString(),
      'Shipment should reference the shipping rate selected by courier-selection service',
    );

    console.log('PASS: Shipment created correctly');

  /**
 * ---------------------------------------------------------
 * TEST 2
 * Initial tracking history
 * ---------------------------------------------------------
 */

console.log('\nTEST 2 — Initial Tracking History');

assert(
  createdShipment.trackingHistory.length === 2,
  'Shipment should contain pending and created tracking history entries',
);

assert(
  createdShipment.trackingHistory[0].status === 'pending',
  'First tracking status should be pending',
);

assert(
  createdShipment.trackingHistory[0].source === 'SYSTEM',
  'Initial pending tracking source should be SYSTEM',
);

assert(
  createdShipment.trackingHistory[1].status === 'created',
  'Second tracking status should be created',
);

assert(
  createdShipment.trackingHistory[1].source === 'SYSTEM',
  'Created tracking source should be SYSTEM',
);

console.log('PASS: Initial tracking history created');

    /**
     * ---------------------------------------------------------
     * TEST 3
     * Duplicate shipment rejection
     * ---------------------------------------------------------
     */

    console.log('\nTEST 3 — Duplicate Shipment Rejection');

    await expectError(
      () =>
        createShipment({
          orderId: orderId.toString(),
          packageWeight: 500,
          packageCount: 1,
        }),
      'Shipment already exists for this order',
    );

    console.log('PASS: Duplicate shipment rejected');

    /**
     * ---------------------------------------------------------
     * TEST 4
     * Inactive courier rejection
     * ---------------------------------------------------------
     */

    console.log('\nTEST 4 — Inactive Courier Rejection');

    const inactiveOrder = await Order.create({
      user: new Types.ObjectId(),

      items: [
        {
          type: 'PRODUCT',
          product: productId,
          variant: variantId,
          name: product.name ?? `${TEST_PREFIX}Product`,
          sku: variant.sku,
          price: 1000,
          quantity: 1,
          weight: 500,
          components: [],
        },
      ],

      shippingAddress: {
        firstName: 'Inactive',
        lastName: 'Courier',
        email: 'inactive-test@example.com',
        phone: '01700000001',

        division: new Types.ObjectId(),
        district: new Types.ObjectId(),
        upazila: new Types.ObjectId(),

        divisionName: 'Dhaka',
        districtName: 'Dhaka',
        upazilaName: 'Dhanmondi',
        areaName: 'Dhanmondi',

        parentLocationName: 'Dhanmondi',
        parentLocationType: 'UPAZILA',
        parentLocation: new Types.ObjectId(),

        addressLine: 'Inactive courier test address',
        postalCode: '1209',
      },

      shippingZone: shippingZoneId,

      shippingPolicy: shippingPolicySnapshot,

      customerShippingCharge: 100,

      subtotal: 1000,
      discountAmount: 0,
      totalAmount: 1100,

      totalWeight: 500,

      paymentMethod: 'COD',
      advanceAmount: 0,
      paidAmount: 0,
      codAmount: 1100,

      estimatedDelivery: {
        minDays: 2,
        maxDays: 3,
      },

      status: 'pending',
      trackingHistory: [],
    });

    try {
      /**
       * Explicitly make the test courier selection deterministic
       * for this negative test by temporarily disabling all
       * active providers for this order's shipping zone would
       * affect shared test data, so instead we verify the
       * inactive provider itself through the courier-selection
       * contract below.
       */

      const inactiveEligibleCouriers = await getEligibleCouriers({
        shippingZoneId: shippingZoneId.toString(),
        weight: 500,
        paymentMethod: 'COD',
        codAmount: inactiveOrder.codAmount,
      });

      assert(
        inactiveEligibleCouriers.every(
          (item) =>
            item.courierProvider.id.toString() !==
            inactiveProviderId.toString(),
        ),
        'Inactive courier should never appear in eligible courier selection',
      );

      console.log(
        'PASS: Inactive courier excluded from eligible courier selection',
      );
    } finally {
      await Order.deleteOne({
        _id: inactiveOrder._id,
      });
    }

    /**
     * ---------------------------------------------------------
     * TEST 5
     * Provider / rate mismatch
     * ---------------------------------------------------------
     */

    console.log('\nTEST 5 — Courier Provider / Shipping Rate Mismatch');

    await expectError(
      () =>
        updateShipment(shipmentId!.toString(), {
          courierProviderId: secondProviderId.toString(),
          shippingRateId: rateId.toString(),
        }),
      'Shipping rate does not belong to selected courier provider',
    );

    console.log('PASS: Provider/rate mismatch rejected');

    /**
     * ---------------------------------------------------------
     * TEST 6
     * Shipping zone mismatch
     * ---------------------------------------------------------
     */

    console.log('\nTEST 6 — Shipping Zone Mismatch');

    const secondZone = await ShippingZone.findOne({
      _id: { $ne: shippingZoneId },
      isActive: true,
    });

    if (secondZone) {
      const secondZoneId = secondZone._id as Types.ObjectId;

     const wrongZoneRate = await ShippingRate.create({
  courierProvider: selectedCourier.courierProvider.id,
  shippingZone: secondZoneId,
  minWeight: 1,
  maxWeight: 1000,
  baseCost: 150,
  codFeePercent: 3,
  isActive: true,
});

      const wrongZoneRateId = wrongZoneRate._id as Types.ObjectId;

      createdIds.rateIds.push(wrongZoneRateId);

      await expectError(
        () =>
          updateShipment(shipmentId!.toString(), {
            shippingRateId: wrongZoneRateId.toString(),
          }),
        'Shipping rate does not belong to order shipping zone',
      );

      console.log('PASS: Shipping zone mismatch rejected');
    } else {
      console.log(
        'SKIP: No second active shipping zone available for zone mismatch test',
      );
    }

    /**
 * ---------------------------------------------------------
 * TEST 7
 * Invalid package weight
 * ---------------------------------------------------------
 */

console.log('\nTEST 7 — Invalid Package Weight');

await expectError(
  () =>
    updateShipment(shipmentId!.toString(), {
      packageWeight: 0,
    }),
  'Package weight must be greater than 0',
);

console.log('PASS: Invalid package weight rejected');
/**
 * ---------------------------------------------------------
 * TEST 8
 * pending -> created
 * ---------------------------------------------------------
 */

console.log('\nTEST 8 — Status Transition: pending -> created');

const pendingTransitionOrder = await Order.create({
  user: new Types.ObjectId(),

  items: [
    {
      type: 'PRODUCT',
      product: productId,
      variant: variantId,
      name: product.name ?? `${TEST_PREFIX}Product`,
      sku: variant.sku,
      price: 1000,
      quantity: 1,
      weight: 500,
      components: [],
    },
  ],

  shippingAddress: {
    firstName: 'Pending',
    lastName: 'Transition',
    email: 'pending-transition@example.com',
    phone: '01700000003',

    division: new Types.ObjectId(),
    district: new Types.ObjectId(),
    upazila: new Types.ObjectId(),

    divisionName: 'Dhaka',
    districtName: 'Dhaka',
    upazilaName: 'Dhanmondi',
    areaName: 'Dhanmondi',

    parentLocationName: 'Dhanmondi',
    parentLocationType: 'UPAZILA',
    parentLocation: new Types.ObjectId(),

    addressLine: 'Pending transition test address',
    postalCode: '1209',
  },

  shippingZone: shippingZoneId,

  shippingPolicy: shippingPolicySnapshot,

  customerShippingCharge: 100,

  subtotal: 1000,
  discountAmount: 0,
  totalAmount: 1100,

  totalWeight: 500,

  paymentMethod: 'COD',
  advanceAmount: 0,
  paidAmount: 0,
  codAmount: 1100,

  estimatedDelivery: {
    minDays: 2,
    maxDays: 3,
  },

  status: 'confirmed',

  trackingHistory: [],
});

const pendingTransitionOrderId =
  pendingTransitionOrder._id as Types.ObjectId;

createdIds.orderIds.push(pendingTransitionOrderId);

const pendingTransitionShipment = await Shipment.create({
  order: pendingTransitionOrderId,
  courierProvider: selectedCourier.courierProvider.id,
  shippingRate: selectedCourier.shippingRate.id,
  packageWeight: 500,
  packageCount: 1,
  status: 'pending',
  trackingHistory: [
    {
      status: 'pending',
      source: 'SYSTEM',
      note: 'Test fixture pending shipment',
      occurredAt: new Date(),
    },
  ],
});

const pendingTransitionShipmentId =
  pendingTransitionShipment._id as Types.ObjectId;

const createdStatusShipment = await updateShipmentStatus(
  pendingTransitionShipmentId.toString(),
  {
    status: 'created',
    note: 'Shipment created with courier',
    source: 'ADMIN',
  },
);

assert(
  createdStatusShipment.status === 'created',
  'Shipment should move to created',
);

assert(
  createdStatusShipment.trackingHistory.length === 2,
  'Tracking history should append created status',
);

assert(
  createdStatusShipment.trackingHistory[1].status === 'created',
  'Second tracking history entry should be created',
);

console.log('PASS: pending -> created');

    /**
     * ---------------------------------------------------------
     * TEST 9
     * Tracking number update
     * ---------------------------------------------------------
     */

    console.log('\nTEST 9 — Tracking Number Update');

    const trackingNumber = `TEST-TRACK-${Date.now()}`;

    const trackingUpdatedShipment =
      await updateShipmentTrackingNumber(
        shipmentId!.toString(),
        trackingNumber,
      );

    assert(
      trackingUpdatedShipment.trackingNumber === trackingNumber,
      'Tracking number should be updated',
    );

    console.log('PASS: Tracking number updated');

    /**
     * ---------------------------------------------------------
     * TEST 10
     * created -> picked_up
     * ---------------------------------------------------------
     */

    console.log('\nTEST 10 — Status Transition: created -> picked_up');

    const pickedUpShipment = await updateShipmentStatus(
      shipmentId!.toString(),
      {
        status: 'picked_up',
        note: 'Package picked up by courier',
        source: 'COURIER',
      },
    );

    assert(
      pickedUpShipment.status === 'picked_up',
      'Shipment should move to picked_up',
    );

    assert(
      Boolean(pickedUpShipment.pickupAt),
      'pickupAt should be set when shipment becomes picked_up',
    );

    console.log('PASS: created -> picked_up');

    /**
     * ---------------------------------------------------------
     * TEST 11
     * picked_up -> in_transit
     * ---------------------------------------------------------
     */

    console.log('\nTEST 11 — Status Transition: picked_up -> in_transit');

    const inTransitShipment = await updateShipmentStatus(
      shipmentId!.toString(),
      {
        status: 'in_transit',
        note: 'Shipment is in transit',
        source: 'WEBHOOK',
      },
    );

    assert(
      inTransitShipment.status === 'in_transit',
      'Shipment should move to in_transit',
    );

    console.log('PASS: picked_up -> in_transit');

    /**
     * ---------------------------------------------------------
     * TEST 12
     * in_transit -> out_for_delivery
     * ---------------------------------------------------------
     */

    console.log(
      '\nTEST 12 — Status Transition: in_transit -> out_for_delivery',
    );

    const outForDeliveryShipment = await updateShipmentStatus(
      shipmentId!.toString(),
      {
        status: 'out_for_delivery',
        note: 'Courier assigned for final delivery',
        source: 'WEBHOOK',
      },
    );

    assert(
      outForDeliveryShipment.status === 'out_for_delivery',
      'Shipment should move to out_for_delivery',
    );

    console.log('PASS: in_transit -> out_for_delivery');

    /**
     * ---------------------------------------------------------
     * TEST 13
     * out_for_delivery -> delivered
     * ---------------------------------------------------------
     */

    console.log(
      '\nTEST 13 — Status Transition: out_for_delivery -> delivered',
    );

    const deliveredShipment = await updateShipmentStatus(
      shipmentId!.toString(),
      {
        status: 'delivered',
        note: 'Package delivered successfully',
        source: 'COURIER',
      },
    );

    assert(
      deliveredShipment.status === 'delivered',
      'Shipment should move to delivered',
    );

    assert(
      Boolean(deliveredShipment.deliveredAt),
      'deliveredAt should be set when shipment becomes delivered',
    );

    console.log('PASS: out_for_delivery -> delivered');

    /**
     * ---------------------------------------------------------
     * TEST 14
     * Invalid rollback
     * ---------------------------------------------------------
     */

    console.log('\nTEST 14 — Invalid Status Rollback');

    await expectError(
      () =>
        updateShipmentStatus(shipmentId!.toString(), {
          status: 'in_transit',
          note: 'Invalid rollback attempt',
          source: 'ADMIN',
        }),
      'Invalid shipment status transition',
    );

    console.log('PASS: Delivered shipment cannot roll back');

    /**
     * ---------------------------------------------------------
     * TEST 15
     * Terminal status protection
     * ---------------------------------------------------------
     */

    console.log('\nTEST 15 — Terminal Status Protection');

    await expectError(
      () =>
        updateShipmentStatus(shipmentId!.toString(), {
          status: 'cancelled',
          note: 'Invalid terminal transition',
          source: 'ADMIN',
        }),
      'Invalid shipment status transition',
    );

    console.log('PASS: Terminal shipment cannot change status');

    /**
     * ---------------------------------------------------------
     * TEST 16
     * Tracking history integrity
     * ---------------------------------------------------------
     */

    console.log('\nTEST 16 — Tracking History Integrity');

    const finalShipment = await getShipmentById(
      shipmentId!.toString(),
    );

    assert(
      finalShipment.trackingHistory.length === 6,
      'Tracking history should contain six lifecycle entries',
    );

    const historyStatuses: string[] =
      finalShipment.trackingHistory.map(
        (entry: { status: string }) => entry.status,
      );

    const expectedStatuses: string[] = [
      'pending',
      'created',
      'picked_up',
      'in_transit',
      'out_for_delivery',
      'delivered',
    ];

    assert(
      JSON.stringify(historyStatuses) ===
        JSON.stringify(expectedStatuses),
      'Tracking history statuses should follow the expected lifecycle',
    );

    console.log('PASS: Tracking history is correct');

    /**
     * ---------------------------------------------------------
     * TEST 17
     * Terminal tracking number protection
     * ---------------------------------------------------------
     */

    console.log('\nTEST 17 — Terminal Tracking Number Protection');

    try {
      await updateShipmentTrackingNumber(
        shipmentId!.toString(),
        `TEST-TRACK-TERMINAL-${Date.now()}`,
      );

      throw new Error(
        'Expected tracking number update to be rejected for delivered shipment',
      );
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      assert(
        error.message.toLowerCase().includes('tracking number'),
        `Expected tracking number restriction error, received "${error.message}"`,
      );

      console.log(`Expected rejection: ${error.message}`);
    }

    const unchangedTrackingShipment =
      await getShipmentById(shipmentId!.toString());

    assert(
      unchangedTrackingShipment.trackingNumber === trackingNumber,
      'Tracking number should remain unchanged after terminal update rejection',
    );

    console.log(
      'PASS: Delivered shipment tracking number cannot be changed',
    );

    /**
     * ---------------------------------------------------------
     * TEST 18
     * Same status rejection
     * ---------------------------------------------------------
     */

    console.log('\nTEST 18 — Same Status Rejection');

    await expectError(
      () =>
        updateShipmentStatus(shipmentId!.toString(), {
          status: 'delivered',
          note: 'Duplicate delivered status',
          source: 'WEBHOOK',
        }),
      'Shipment is already in delivered status',
    );

    console.log('PASS: Same status rejected');

    /**
     * ---------------------------------------------------------
     * TEST 19
     * Non-status shipment update
     * ---------------------------------------------------------
     */

    console.log('\nTEST 19 — Non-status Shipment Update');

    const updatedShipment = await updateShipment(
      shipmentId!.toString(),
      {
        packageCount: 2,
        courierReference: 'TEST-COURIER-REF',
      },
    );

    assert(
      updatedShipment.packageCount === 2,
      'Package count should update',
    );

    assert(
      updatedShipment.courierReference === 'TEST-COURIER-REF',
      'Courier reference should update',
    );

    assert(
      updatedShipment.status === 'delivered',
      'Non-status update should not change shipment status',
    );

    console.log('PASS: Non-status shipment update works');

    /**
     * ---------------------------------------------------------
     * TEST 20
     * Delete delivered shipment rejection
     * ---------------------------------------------------------
     */

    console.log('\nTEST 20 — Delete Terminal Shipment Rejection');

    await expectError(
      () => deleteShipment(shipmentId!.toString()),
      'Only pending shipments can be deleted',
    );

    console.log('PASS: Delivered shipment cannot be deleted');

    /**
 * ---------------------------------------------------------
 * TEST 21
 * Pending shipment deletion
 * ---------------------------------------------------------
 */

console.log('\nTEST 21 — Pending Shipment Deletion');

const deleteTestOrder = await Order.create({
  user: new Types.ObjectId(),

  items: [
    {
      type: 'PRODUCT',
      product: productId,
      variant: variantId,
      name: product.name ?? `${TEST_PREFIX}Product`,
      sku: variant.sku,
      price: 1000,
      quantity: 1,
      weight: 500,
      components: [],
    },
  ],

  shippingAddress: {
    firstName: 'Delete',
    lastName: 'Test',
    email: 'delete-test@example.com',
    phone: '01700000002',

    division: new Types.ObjectId(),
    district: new Types.ObjectId(),
    upazila: new Types.ObjectId(),

    divisionName: 'Dhaka',
    districtName: 'Dhaka',
    upazilaName: 'Dhanmondi',
    areaName: 'Dhanmondi',

    parentLocationName: 'Dhanmondi',
    parentLocationType: 'UPAZILA',
    parentLocation: new Types.ObjectId(),

    addressLine: 'Delete shipment test address',
    postalCode: '1209',
  },

  shippingZone: shippingZoneId,

  shippingPolicy: shippingPolicySnapshot,

  customerShippingCharge: 100,

  subtotal: 1000,
  discountAmount: 0,
  totalAmount: 1100,

  totalWeight: 500,

  paymentMethod: 'COD',
  advanceAmount: 0,
  paidAmount: 0,
  codAmount: 1100,

  estimatedDelivery: {
    minDays: 2,
    maxDays: 3,
  },

  status: 'confirmed',
  trackingHistory: [],
});

const pendingShipment = await Shipment.create({
  order: deleteTestOrder._id,
  courierProvider: selectedCourier.courierProvider.id,
  shippingRate: selectedCourier.shippingRate.id,
  packageWeight: 500,
  packageCount: 1,
  status: 'pending',
  trackingHistory: [
    {
      status: 'pending',
      source: 'SYSTEM',
      note: 'Pending shipment deletion test fixture',
      occurredAt: new Date(),
    },
  ],
});

await deleteShipment(pendingShipment._id.toString());

const deletedShipment = await Shipment.findById(
  pendingShipment._id,
);

assert(
  deletedShipment === null,
  'Pending shipment should be deleted successfully',
);

await Order.deleteOne({
  _id: deleteTestOrder._id,
});

console.log('PASS: Pending shipment deleted successfully');
    /**
     * ---------------------------------------------------------
     * FINAL RESULT
     * ---------------------------------------------------------
     */

    console.log('\n========================================');
    console.log('FINAL RESULT');
    console.log('========================================');
    console.log('All Shipment runtime tests passed.');
    console.log('Temporary test data cleaned up.');
    console.log('========================================\n');
  } catch (error) {
    console.error('\n========================================');
    console.error('SHIPMENT TEST FAILED');
    console.error('========================================\n');

    if (error instanceof Error) {
      console.error(error.message);
      console.error(error.stack);
    } else {
      console.error(error);
    }

    process.exitCode = 1;
  } finally {
    await cleanup(createdIds);

    if (shipmentId) {
      await Shipment.deleteOne({
        _id: shipmentId,
      });
    }

    await disconnectDatabase();
  }
};

void run();