import 'dotenv/config';

import mongoose, { Types } from 'mongoose';
import request from 'supertest';

import app from '../app';

import User from '../models/user.model';
import { Product } from '../models/product.model';
import { ProductVariant } from '../models/product-variant.model';
import { Order } from '../models/order.model';

import { generateAccessToken } from '../utils/jwt';

const TEST_PREFIX = 'ADMIN_ORDER_API_TEST';

const assert = (condition: boolean, message: string) => {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
};

const createObjectId = () => new Types.ObjectId();

const buildShippingAddress = () => ({
  firstName: 'Admin',
  lastName: 'Test',
  email: 'admin-order-test@example.com',
  phone: '01700000000',

  division: createObjectId(),
  divisionName: 'Dhaka',

  district: createObjectId(),
  districtName: 'Dhaka',

  parentLocation: createObjectId(),
  parentLocationType: 'UPAZILA' as const,
  parentLocationName: 'Dhanmondi',

  area: createObjectId(),
  areaName: 'Dhanmondi Area',

  addressLine: 'Admin Order API Test Address',
  postalCode: '1209',

  latitude: 23.7461,
  longitude: 90.3742,
});

const buildShippingPolicy = () => ({
  type: 'STANDARD' as const,
  thresholdAmount: undefined,
  customerCharge: 60,
  reason: 'STANDARD_RATE' as const,

  codAdvance: {
    enabled: false,
    shippingZones: [],
    type: 'FIXED' as const,
    value: 0,
  },
});

const buildOrder = ({
  userId,
  productId,
  variantId,
  sku,
  status = 'pending',
}: {
  userId: Types.ObjectId;
  productId: Types.ObjectId;
  variantId: Types.ObjectId;
  sku: string;
  status?: 'pending' | 'confirmed';
}) => ({
  user: userId,

  items: [
    {
      type: 'PRODUCT' as const,
      product: productId,
      variant: variantId,
      name: `${TEST_PREFIX} Product`,
      sku,
      price: 1000,
      quantity: 1,
      weight: 100,
      components: [],
    },
  ],

  shippingAddress: buildShippingAddress(),

  shippingZone: createObjectId(),

  estimatedDelivery: {
    minDays: 2,
    maxDays: 4,
  },

  shippingPolicy: buildShippingPolicy(),

  customerShippingCharge: 60,

  totalWeight: 100,

  subtotal: 1000,

  discountAmount: 0,

  totalAmount: 1060,

  paymentMethod: 'COD' as const,

  advanceAmount: 0,

  paidAmount: 0,

  codAmount: 1060,

  status,

  risk: {
    level: 'LOW' as const,
    score: 0,
    status: 'PENDING' as const,
    reasons: [],
  },

  trackingHistory: [
    {
      status,
      source: 'SYSTEM' as const,
      note: `${TEST_PREFIX}: test order created`,
      timestamp: new Date(),
    },
  ],
});

const run = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured');
  }

  await mongoose.connect(mongoUri);

  console.log('Connected to MongoDB.');
  console.log('');
  console.log('========================================');
  console.log('ADMIN ORDER MANAGEMENT API TEST');
  console.log('========================================');

  const adminUserId = createObjectId();
  const customerUserId = createObjectId();

  const productIds: Types.ObjectId[] = [];
  const variantIds: Types.ObjectId[] = [];
  const orderIds: Types.ObjectId[] = [];
  const userIds: Types.ObjectId[] = [];

  try {
    /* ================================================================ */
    /* CREATE TEST ADMIN + CUSTOMER                                     */
    /* ================================================================ */

    console.log('Preparing test users...');

    const adminUser = await User.create({
      _id: adminUserId,
      name: `${TEST_PREFIX} Admin`,
      email: `${TEST_PREFIX.toLowerCase()}-admin-${Date.now()}@example.com`,
      role: 'admin',
      isActive: true,
    });

    const customerUser = await User.create({
      _id: customerUserId,
      name: `${TEST_PREFIX} Customer`,
      email: `${TEST_PREFIX.toLowerCase()}-customer-${Date.now()}@example.com`,
      role: 'customer',
      isActive: true,
    });

    userIds.push(adminUser._id, customerUser._id);

    const adminToken = generateAccessToken({
      userId: adminUser._id.toString(),
      role: 'admin',
    });

    const customerToken = generateAccessToken({
      userId: customerUser._id.toString(),
      role: 'customer',
    });

    const adminCookie = `adminAccessToken=${adminToken}`;
    const customerCookie = `adminAccessToken=${customerToken}`;

    console.log('✓ Test admin created');
    console.log('✓ Test customer created');
    console.log('');

    /* ================================================================ */
    /* CREATE TEST PRODUCT + VARIANT                                    */
    /* ================================================================ */

    console.log('Preparing test product...');

    const product = await Product.create({
      name: `${TEST_PREFIX} Product`,
      slug: `${TEST_PREFIX.toLowerCase()}-${Date.now()}`,
      status: 'active',
      condition: 'new',
    });

    productIds.push(product._id);

    const variant = await ProductVariant.create({
      product: product._id,
      sku: `${TEST_PREFIX}-VARIANT-${Date.now()}`,
      price: 1000,
      buyingPrice: 500,
      stockQuantity: 20,
      lowStockThreshold: 5,
      unitName: 'pcs',
      weight: 100,
      isActive: true,
    });

    variantIds.push(variant._id);

    console.log('✓ Test product created');
    console.log(`✓ Test variant stock: ${variant.stockQuantity}`);
    console.log('');

    /* ================================================================ */
    /* 1. UNAUTHENTICATED REQUEST                                      */
    /* ================================================================ */

    console.log('1/11 Testing unauthenticated admin access...');

    const unauthenticatedResponse = await request(app).get(
      '/api/v1/admin/orders',
    );

    assert(
      unauthenticatedResponse.status === 401,
      `Expected 401, received ${unauthenticatedResponse.status}`,
    );

    assert(
      unauthenticatedResponse.body?.success === false,
      'Unauthenticated response should have success=false',
    );

    console.log('✓ Unauthenticated admin access rejected');
    console.log('');

    /* ================================================================ */
    /* 2. CUSTOMER TOKEN AGAINST ADMIN ROUTE                           */
    /* ================================================================ */

    console.log('2/11 Testing customer token against admin route...');

    const customerAdminResponse = await request(app)
      .get('/api/v1/admin/orders')
      .set('Cookie', customerCookie);

    assert(
      customerAdminResponse.status === 403,
      `Expected 403 for customer token, received ${customerAdminResponse.status}`,
    );

    console.log('✓ Customer token rejected from admin route');
    console.log('');

    /* ================================================================ */
    /* CREATE PENDING ORDER                                             */
    /* ================================================================ */

    console.log('Creating pending test order...');

    const pendingOrder = await Order.create(
      buildOrder({
        userId: customerUser._id,
        productId: product._id,
        variantId: variant._id,
        sku: variant.sku,
      }),
    );

    orderIds.push(pendingOrder._id);

    console.log(`✓ Pending order created: ${pendingOrder._id}`);
    console.log('');

    /* ================================================================ */
    /* 3. ADMIN ORDER LIST                                              */
    /* ================================================================ */

    console.log('3/11 Testing admin order list...');

    const listResponse = await request(app)
      .get('/api/v1/admin/orders')
      .set('Cookie', adminCookie);

    assert(
      listResponse.status === 200,
      `Expected 200 from admin order list, received ${listResponse.status}`,
    );

    assert(
      listResponse.body?.success === true,
      'Admin order list should return success=true',
    );

    assert(
      Array.isArray(listResponse.body?.data?.orders),
      'Admin order list should return orders array',
    );

    const listedOrder = listResponse.body.data.orders.find(
      (item: { order?: { _id?: string; id?: string } }) => {
        const orderId = item?.order?._id ?? item?.order?.id;

        return String(orderId) === String(pendingOrder._id);
      },
    );

    assert(
      !!listedOrder,
      'Created pending order should appear in admin order list',
    );

    assert(
      listedOrder?.order?.status === 'pending',
      'Listed test order should have pending status',
    );

    console.log('✓ Admin order list accessible');
    console.log('✓ Test order found in order list');
    console.log('');

    /* ================================================================ */
    /* 4. ADMIN ORDER DETAILS                                           */
    /* ================================================================ */

    console.log('4/11 Testing admin order details...');

    const detailsResponse = await request(app)
      .get(`/api/v1/admin/orders/${pendingOrder._id}`)
      .set('Cookie', adminCookie);

    assert(
      detailsResponse.status === 200,
      `Expected 200 from admin order details, received ${detailsResponse.status}`,
    );

    assert(
      detailsResponse.body?.success === true,
      'Admin order details should return success=true',
    );

    const returnedOrder =
      detailsResponse.body?.data?.order ??
      detailsResponse.body?.data;

    assert(
      !!returnedOrder,
      'Admin order details should return order data',
    );

    assert(
      String(returnedOrder._id ?? returnedOrder.id) ===
        String(pendingOrder._id),
      'Admin order details should return requested order',
    );

    console.log('✓ Admin order details accessible');
    console.log('');

    /* ================================================================ */
    /* 5. ADMIN CONFIRM                                                */
    /* ================================================================ */

    console.log('5/11 Testing admin order confirmation...');

    const confirmResponse = await request(app)
      .post(`/api/v1/admin/orders/${pendingOrder._id}/confirm`)
      .set('Cookie', adminCookie)
      .send({
        note: `${TEST_PREFIX}: confirmed by admin`,
      });

    assert(
      confirmResponse.status === 200,
      `Expected 200 from admin confirmation, received ${confirmResponse.status}`,
    );

    assert(
      confirmResponse.body?.success === true,
      'Admin confirmation should return success=true',
    );

    const confirmedOrder = await Order.findById(pendingOrder._id)
      .select('_id status trackingHistory')
      .lean();

    assert(
      !!confirmedOrder,
      'Confirmed order should still exist',
    );

    assert(
      confirmedOrder!.status === 'confirmed',
      'Admin confirm should change order status to confirmed',
    );

    const confirmationHistory = confirmedOrder!.trackingHistory.find(
      (entry) =>
        entry.source === 'ADMIN' &&
        entry.note === `${TEST_PREFIX}: confirmed by admin`,
    );

    assert(
      !!confirmationHistory,
      'Admin confirmation should create tracking history entry',
    );

    assert(
      confirmationHistory!.customerVisible !== false,
      'Admin confirmation history should remain customer-visible',
    );

    console.log('✓ Admin confirmation succeeded');
    console.log('✓ Order status changed to confirmed');
    console.log('✓ Confirmation history created');
    console.log('');

    /* ================================================================ */
    /* 6. DUPLICATE CONFIRM                                             */
    /* ================================================================ */

    console.log('6/11 Testing duplicate admin confirmation...');

    const duplicateConfirmResponse = await request(app)
      .post(`/api/v1/admin/orders/${pendingOrder._id}/confirm`)
      .set('Cookie', adminCookie)
      .send();

    assert(
      duplicateConfirmResponse.status >= 400 &&
        duplicateConfirmResponse.status < 500,
      `Duplicate confirmation should fail with 4xx, received ${duplicateConfirmResponse.status}`,
    );

    console.log('✓ Duplicate confirmation rejected');
    console.log('');

    /* ================================================================ */
    /* 7. ADMIN INTERNAL NOTE                                          */
    /* ================================================================ */

    console.log('7/11 Testing admin internal note...');

    const internalNote = `${TEST_PREFIX}: internal admin note`;

    const noteResponse = await request(app)
      .post(`/api/v1/admin/orders/${pendingOrder._id}/notes`)
      .set('Cookie', adminCookie)
      .send({
        note: internalNote,
      });

    assert(
      noteResponse.status === 201,
      `Expected 201 from admin note endpoint, received ${noteResponse.status}`,
    );

    assert(
      noteResponse.body?.success === true,
      'Admin note response should return success=true',
    );

    const orderWithNote = await Order.findById(pendingOrder._id)
      .select('_id trackingHistory')
      .lean();

    assert(
      !!orderWithNote,
      'Order should exist after adding internal note',
    );

    const storedInternalNote = orderWithNote!.trackingHistory.find(
      (entry) =>
        entry.note === internalNote &&
        entry.source === 'ADMIN',
    );

    assert(
      !!storedInternalNote,
      'Internal admin note should be stored',
    );

    assert(
      storedInternalNote!.customerVisible === false,
      'Internal admin note must have customerVisible=false',
    );

    console.log('✓ Internal note created');
    console.log('✓ customerVisible=false verified');
    console.log('');

    /* ================================================================ */
    /* 8. CUSTOMER TRACKING VISIBILITY                                */
    /* ================================================================ */

    console.log('8/11 Testing customer tracking hides internal note...');

    const customerAccessToken = generateAccessToken({
      userId: customerUser._id.toString(),
      role: 'customer',
    });

    const customerTrackingResponse = await request(app)
      .get(`/api/v1/orders/${pendingOrder._id}/tracking`)
     .set('Cookie', `customerAccessToken=${customerAccessToken}`);

    assert(
      customerTrackingResponse.status === 200,
      `Expected 200 from customer tracking, received ${customerTrackingResponse.status}`,
    );

    assert(
      customerTrackingResponse.body?.success === true,
      'Customer tracking should return success=true',
    );

    const trackingData = customerTrackingResponse.body?.data;

    assert(
      !!trackingData,
      'Customer tracking should return data',
    );

    assert(
      Array.isArray(trackingData.trackingHistory),
      'Customer tracking should return trackingHistory array',
    );

    const leakedInternalNote = trackingData.trackingHistory.find(
      (entry: { note?: string }) => entry.note === internalNote,
    );

    assert(
      !leakedInternalNote,
      'Customer tracking must not expose internal admin note',
    );

    console.log('✓ Customer tracking endpoint accessible');
    console.log('✓ Internal admin note hidden from customer');
    console.log('');

    /* ================================================================ */
    /* 9. INVALID ORDER STATUS: PENDING → CONFIRMED                   */
    /* ================================================================ */

    console.log('9/11 Testing protected status transition...');

    const statusTestOrder = await Order.create(
      buildOrder({
        userId: customerUser._id,
        productId: product._id,
        variantId: variant._id,
        sku: variant.sku,
      }),
    );

    orderIds.push(statusTestOrder._id);

    const protectedStatusResponse = await request(app)
      .patch(`/api/v1/admin/orders/${statusTestOrder._id}/status`)
      .set('Cookie', adminCookie)
      .send({
        status: 'confirmed',
      });

    assert(
      protectedStatusResponse.status >= 400 &&
        protectedStatusResponse.status < 500,
      `Pending → confirmed through generic status API must fail, received ${protectedStatusResponse.status}`,
    );

    const unchangedStatusOrder = await Order.findById(
      statusTestOrder._id,
    )
      .select('_id status')
      .lean();

    assert(
      unchangedStatusOrder?.status === 'pending',
      'Protected status transition must leave order pending',
    );

    console.log('✓ pending → confirmed generic status update rejected');
    console.log('✓ Order remained pending');
    console.log('');

    /* ================================================================ */
    /* 10. SHIPMENT-OWNED STATUS                                      */
    /* ================================================================ */

    console.log('10/11 Testing shipment-owned status protection...');

    const shipmentOwnedTestOrder = await Order.create(
      buildOrder({
        userId: customerUser._id,
        productId: product._id,
        variantId: variant._id,
        sku: variant.sku,
        status: 'confirmed',
      }),
    );

    orderIds.push(shipmentOwnedTestOrder._id);

    const shipmentOwnedResponse = await request(app)
      .patch(
        `/api/v1/admin/orders/${shipmentOwnedTestOrder._id}/status`,
      )
      .set('Cookie', adminCookie)
      .send({
        status: 'shipped',
      });

    assert(
      shipmentOwnedResponse.status >= 400 &&
        shipmentOwnedResponse.status < 500,
      `Shipment-owned status should be rejected, received ${shipmentOwnedResponse.status}`,
    );

    const unchangedShipmentOrder = await Order.findById(
      shipmentOwnedTestOrder._id,
    )
      .select('_id status')
      .lean();

    assert(
      unchangedShipmentOrder?.status === 'confirmed',
      'Shipment-owned status rejection must leave order confirmed',
    );

    console.log('✓ Shipment-owned status update rejected');
    console.log('✓ Order remained confirmed');
    console.log('');

    /* ================================================================ */
    /* 11. ADMIN CANCEL PENDING ORDER                                  */
    /* ================================================================ */

    console.log('11/11 Testing admin cancellation of pending order...');

    const cancelTestOrder = await Order.create(
      buildOrder({
        userId: customerUser._id,
        productId: product._id,
        variantId: variant._id,
        sku: variant.sku,
      }),
    );

    orderIds.push(cancelTestOrder._id);

    const cancelNote = `${TEST_PREFIX}: cancelled by admin`;

    const cancelResponse = await request(app)
      .post(`/api/v1/admin/orders/${cancelTestOrder._id}/cancel`)
      .set('Cookie', adminCookie)
      .send({
        note: cancelNote,
      });

    assert(
      cancelResponse.status === 200,
      `Expected 200 from admin cancellation, received ${cancelResponse.status}`,
    );

    assert(
      cancelResponse.body?.success === true,
      'Admin cancellation should return success=true',
    );

    const cancelledOrder = await Order.findById(
      cancelTestOrder._id,
    )
      .select('_id status trackingHistory')
      .lean();

    assert(
      !!cancelledOrder,
      'Cancelled order should still exist',
    );

    assert(
      cancelledOrder!.status === 'cancelled',
      'Admin cancellation should change order status to cancelled',
    );

    const cancellationHistory = cancelledOrder!.trackingHistory.find(
      (entry) =>
        entry.source === 'ADMIN' &&
        entry.note === cancelNote,
    );

    assert(
      !!cancellationHistory,
      'Admin cancellation should create tracking history entry',
    );

    assert(
      cancellationHistory!.customerVisible === true,
      'Admin cancellation history should be customer-visible',
    );

    console.log('✓ Pending order cancelled');
    console.log('✓ Cancellation history created');
    console.log('');

    /* ================================================================ */
    /* SUCCESS                                                          */
    /* ================================================================ */

    console.log('========================================');
    console.log('ADMIN ORDER API TEST RESULT');
    console.log('========================================');

    console.log('✓ UNAUTHENTICATED_ACCESS_PROTECTION');
    console.log('✓ CUSTOMER_ROLE_ACCESS_PROTECTION');
    console.log('✓ ADMIN_ORDER_LIST');
    console.log('✓ ADMIN_ORDER_DETAILS');
    console.log('✓ ADMIN_CONFIRM_ORDER');
    console.log('✓ DUPLICATE_CONFIRM_PROTECTION');
    console.log('✓ ADMIN_INTERNAL_NOTE');
    console.log('✓ CUSTOMER_TRACKING_NOTE_VISIBILITY');
    console.log('✓ PROTECTED_CONFIRM_STATUS_TRANSITION');
    console.log('✓ SHIPMENT_OWNED_STATUS_PROTECTION');
    console.log('✓ ADMIN_CANCEL_PENDING_ORDER');
    console.log('');
    console.log('✓ ALL ADMIN ORDER MANAGEMENT API TESTS PASSED');
  } finally {
    /* ================================================================ */
    /* CLEANUP                                                          */
    /* ================================================================ */

    if (orderIds.length > 0) {
      await Order.deleteMany({
        _id: { $in: orderIds },
      });
    }

    if (variantIds.length > 0) {
      await ProductVariant.deleteMany({
        _id: { $in: variantIds },
      });
    }

    if (productIds.length > 0) {
      await Product.deleteMany({
        _id: { $in: productIds },
      });
    }

    if (userIds.length > 0) {
      await User.deleteMany({
        _id: { $in: userIds },
      });
    }

    console.log('');
    console.log('Temporary admin order test data cleaned up.');

    await mongoose.disconnect();

    console.log('Disconnected from MongoDB.');
  }
};

run().catch((error) => {
  console.error('');
  console.error(
    'Admin Order Management API test failed:',
    error,
  );

  process.exit(1);
});