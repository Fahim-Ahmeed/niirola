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

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not configured');
}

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
  try {
    await operation();

    throw new Error(`Expected error "${expectedMessage}", but operation succeeded`);
  } catch (error) {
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
};

const connectDatabase = async (): Promise<void> => {
  await mongoose.connect(MONGODB_URI);
};

const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
};

const cleanup = async (ids: {
  orderId?: Types.ObjectId;
  productId?: Types.ObjectId;
  variantId?: Types.ObjectId;
  providerIds?: Types.ObjectId[];
  rateIds?: Types.ObjectId[];
}): Promise<void> => {
  if (ids.orderId) {
    await Order.deleteOne({ _id: ids.orderId });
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
    orderId?: Types.ObjectId;
    productId?: Types.ObjectId;
    variantId?: Types.ObjectId;
    providerIds: Types.ObjectId[];
    rateIds: Types.ObjectId[];
  } = {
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
      throw new Error('No active INSIDE_DHAKA shipping zone found for shipment test');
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
      apiConfig: {
        environment: 'sandbox',
      },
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
      apiConfig: {
        environment: 'sandbox',
      },
    });

    const secondProviderId = secondProvider._id as Types.ObjectId;

    createdIds.providerIds.push(providerId, inactiveProviderId, secondProviderId);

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

    const secondProviderRate = await ShippingRate.create({
      courierProvider: secondProviderId,
      shippingZone: shippingZoneId,
      minWeight: 1,
      maxWeight: 1000,
      baseCost: 120,
      codFeePercent: 3,
      isActive: true,
    });

    const secondProviderRateId = secondProviderRate._id as Types.ObjectId;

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

        addressLine: 'Shipment runtime test address',
        postalCode: '1209',
      },

      shippingZone: shippingZoneId,

      shippingPolicy: shippingPolicySnapshot,

      customerShippingCharge: 100,

      subtotal: 1000,
      discountAmount: 0,
      totalAmount: 1100,

      paymentMethod: 'COD',
      advanceAmount: 0,
      paidAmount: 0,
      codAmount: 1100,

      status: 'pending',

      trackingHistory: [],
    });

    const orderId = order._id as Types.ObjectId;
    createdIds.orderId = orderId;

    console.log(`Using order: ${orderId}`);
    console.log(`Using courier provider: ${providerId}`);
    console.log(`Using shipping rate: ${rateId}`);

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

    assert(createdShipment.status === 'pending', 'New shipment should start with pending status');

    assert(
      createdShipment.order.toString() === orderId.toString(),
      'Shipment should reference correct order',
    );

    assert(
      createdShipment.courierProvider.toString() === providerId.toString(),
      'Shipment should reference correct courier provider',
    );

    assert(
      createdShipment.shippingRate?.toString() === rateId.toString(),
      'Shipment should reference correct shipping rate',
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
      createdShipment.trackingHistory.length === 1,
      'Shipment should contain initial tracking history entry',
    );

    assert(
      createdShipment.trackingHistory[0].status === 'pending',
      'Initial tracking status should be pending',
    );

    assert(
      createdShipment.trackingHistory[0].source === 'SYSTEM',
      'Initial tracking source should be SYSTEM',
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

        addressLine: 'Inactive courier test address',
        postalCode: '1209',
      },

      shippingZone: shippingZoneId,

      shippingPolicy: shippingPolicySnapshot,

      customerShippingCharge: 100,

      subtotal: 1000,
      discountAmount: 0,
      totalAmount: 1100,

      paymentMethod: 'COD',
      advanceAmount: 0,
      paidAmount: 0,
      codAmount: 1100,

      status: 'pending',
      trackingHistory: [],
    });

    try {
      await expectError(
        () =>
          createShipment({
            orderId: inactiveOrder._id.toString(),
            packageWeight: 500,
            packageCount: 1,
          }),
        'Courier provider is not active',
      );

      console.log('PASS: Inactive courier rejected');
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
        courierProvider: providerId,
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
      console.log('SKIP: No second active shipping zone available for zone mismatch test');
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
      'Package weight does not match shipping rate',
    );

    console.log('PASS: Invalid package weight rejected');

    /**
     * ---------------------------------------------------------
     * TEST 8
     * pending -> created
     * ---------------------------------------------------------
     */

    console.log('\nTEST 8 — Status Transition: pending -> created');

    const createdStatusShipment = await updateShipmentStatus(shipmentId!.toString(), {
      status: 'created',
      note: 'Shipment created with courier',
      source: 'ADMIN',
    });

    assert(createdStatusShipment.status === 'created', 'Shipment should move to created');

    assert(
      createdStatusShipment.trackingHistory.length === 2,
      'Tracking history should append created status',
    );

    console.log('PASS: pending -> created');

    /**
     * ---------------------------------------------------------
     * TEST 9
     * created -> picked_up
     * ---------------------------------------------------------
     */

    console.log('\nTEST 9 — Status Transition: created -> picked_up');

    const pickedUpShipment = await updateShipmentStatus(shipmentId!.toString(), {
      status: 'picked_up',
      note: 'Package picked up by courier',
      source: 'COURIER',
    });

    assert(pickedUpShipment.status === 'picked_up', 'Shipment should move to picked_up');

    assert(
      Boolean(pickedUpShipment.pickupAt),
      'pickupAt should be set when shipment becomes picked_up',
    );

    console.log('PASS: created -> picked_up');

    /**
     * ---------------------------------------------------------
     * TEST 10
     * picked_up -> in_transit
     * ---------------------------------------------------------
     */

    console.log('\nTEST 10 — Status Transition: picked_up -> in_transit');

    const inTransitShipment = await updateShipmentStatus(shipmentId!.toString(), {
      status: 'in_transit',
      note: 'Shipment is in transit',
      source: 'WEBHOOK',
    });

    assert(inTransitShipment.status === 'in_transit', 'Shipment should move to in_transit');

    console.log('PASS: picked_up -> in_transit');

    /**
     * ---------------------------------------------------------
     * TEST 11
     * in_transit -> out_for_delivery
     * ---------------------------------------------------------
     */

    console.log('\nTEST 11 — Status Transition: in_transit -> out_for_delivery');

    const outForDeliveryShipment = await updateShipmentStatus(shipmentId!.toString(), {
      status: 'out_for_delivery',
      note: 'Courier assigned for final delivery',
      source: 'WEBHOOK',
    });

    assert(
      outForDeliveryShipment.status === 'out_for_delivery',
      'Shipment should move to out_for_delivery',
    );

    console.log('PASS: in_transit -> out_for_delivery');

    /**
     * ---------------------------------------------------------
     * TEST 12
     * out_for_delivery -> delivered
     * ---------------------------------------------------------
     */

    console.log('\nTEST 12 — Status Transition: out_for_delivery -> delivered');

    const deliveredShipment = await updateShipmentStatus(shipmentId!.toString(), {
      status: 'delivered',
      note: 'Package delivered successfully',
      source: 'COURIER',
    });

    assert(deliveredShipment.status === 'delivered', 'Shipment should move to delivered');

    assert(
      Boolean(deliveredShipment.deliveredAt),
      'deliveredAt should be set when shipment becomes delivered',
    );

    console.log('PASS: out_for_delivery -> delivered');

    /**
     * ---------------------------------------------------------
     * TEST 13
     * Invalid rollback
     * ---------------------------------------------------------
     */

    console.log('\nTEST 13 — Invalid Status Rollback');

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
     * TEST 14
     * Terminal status protection
     * ---------------------------------------------------------
     */

    console.log('\nTEST 14 — Terminal Status Protection');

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
     * TEST 15
     * Tracking history integrity
     * ---------------------------------------------------------
     */

    console.log('\nTEST 15 — Tracking History Integrity');

    const finalShipment = await getShipmentById(shipmentId!.toString());

    assert(
      finalShipment.trackingHistory.length === 6,
      'Tracking history should contain six lifecycle entries',
    );

    const historyStatuses: string[] = finalShipment.trackingHistory.map(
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
      JSON.stringify(historyStatuses) === JSON.stringify(expectedStatuses),
      'Tracking history statuses should follow the expected lifecycle',
    );

    console.log('PASS: Tracking history is correct');

    /**
     * ---------------------------------------------------------
     * TEST 16
     * Tracking number update
     * ---------------------------------------------------------
     */

    console.log('\nTEST 16 — Tracking Number Update');

    const trackingNumber = `TEST-TRACK-${Date.now()}`;

    const trackingUpdatedShipment = await updateShipmentTrackingNumber(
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
     * TEST 17
     * Same status rejection
     * ---------------------------------------------------------
     */

    console.log('\nTEST 17 — Same Status Rejection');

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
     * TEST 18
     * Non-status shipment update
     * ---------------------------------------------------------
     */

    console.log('\nTEST 18 — Non-status Shipment Update');

    const updatedShipment = await updateShipment(shipmentId!.toString(), {
      packageCount: 2,
      courierReference: 'TEST-COURIER-REF',
    });

    assert(updatedShipment.packageCount === 2, 'Package count should update');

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
     * TEST 19
     * Delete delivered shipment rejection
     * ---------------------------------------------------------
     */

    console.log('\nTEST 19 — Delete Terminal Shipment Rejection');

    await expectError(
      () => deleteShipment(shipmentId!.toString()),
      'Only pending shipments can be deleted',
    );

    console.log('PASS: Delivered shipment cannot be deleted');

    /**
     * ---------------------------------------------------------
     * TEST 20
     * Pending shipment deletion
     * ---------------------------------------------------------
     */

    console.log('\nTEST 20 — Pending Shipment Deletion');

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

        addressLine: 'Delete shipment test address',
        postalCode: '1209',
      },

      shippingZone: shippingZoneId,

      shippingPolicy: shippingPolicySnapshot,

      customerShippingCharge: 100,

      subtotal: 1000,
      discountAmount: 0,
      totalAmount: 1100,

      paymentMethod: 'COD',
      advanceAmount: 0,
      paidAmount: 0,
      codAmount: 1100,

      status: 'pending',
      trackingHistory: [],
    });

    const pendingShipment = await createShipment({
      orderId: deleteTestOrder._id.toString(),
      packageWeight: 500,
      packageCount: 1,
    });

    await deleteShipment(pendingShipment._id.toString());

    const deletedShipment = await Shipment.findById(pendingShipment._id);

    assert(deletedShipment === null, 'Pending shipment should be deleted successfully');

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
