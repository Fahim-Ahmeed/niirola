import 'dotenv/config';

import mongoose, { Types } from 'mongoose';

import { Order, Payment } from '../models';

import { processPaymentCallback } from '../services/payment.service';

import type { PaymentGateway } from '../services/payment/gateways/payment.gateway';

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

/*
 * ============================================================
 * TEST DATA
 * ============================================================
 */

const TEST_USER_ID = new Types.ObjectId();

const createdOrderIds: Types.ObjectId[] = [];
const createdPaymentIds: Types.ObjectId[] = [];

/*
 * Fake gateway.
 *
 * We do NOT call SSLCommerz.
 *
 * The payment service only needs verifyPayment()
 * for processPaymentCallback().
 */

const createFakeGateway = (options: {
  success: boolean;
  amount?: number;
  transactionId?: string;
  gatewayTransactionId?: string;
}): PaymentGateway => {
  return {
    name: 'sslcommerz',

    initiatePayment: async () => ({
      success: true,

      gateway: 'sslcommerz',

      paymentUrl: 'https://example.test/payment',

      transactionId: options.transactionId ?? 'TEST_TRANSACTION',

      rawResponse: {
        test: true,
        source: 'payment.runtime-test',
      },
    }),

    verifyPayment: async () => ({
      success: options.success,

      transactionId: options.transactionId ?? 'TEST_TRANSACTION',

      gatewayTransactionId: options.gatewayTransactionId ?? 'TEST_GATEWAY_TRANSACTION',

      amount: options.amount,

      currency: 'BDT',

      rawResponse: {
        test: true,
        source: 'payment.runtime-test',
      },
    }),
  };
};

/*
 * ============================================================
 * TEST ORDER FACTORY
 * ============================================================
 */

const createTestOrder = async (options?: { totalAmount?: number }) => {
  const totalAmount = options?.totalAmount ?? 1000;

  const order = await Order.create({
    user: TEST_USER_ID,

    items: [
      {
        type: 'PRODUCT',

        product: new Types.ObjectId(),

        variant: new Types.ObjectId(),

        name: 'Runtime Test Product',

        sku: `TEST-SKU-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,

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

    shippingZone: new Types.ObjectId(),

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

    paidAmount: 0,

    codAmount: 0,

    status: 'pending',

    risk: {
      level: 'LOW',

      score: 0,

      status: 'PENDING',

      reasons: [],
    },

    trackingHistory: [
      {
        status: 'pending',

        note: 'Runtime test order created.',

        timestamp: new Date(),

        source: 'SYSTEM',
      },
    ],
  });

  createdOrderIds.push(order._id);

  return order;
};

/*
 * ============================================================
 * TEST PAYMENT FACTORY
 * ============================================================
 */

const createTestPayment = async (
  orderId: Types.ObjectId,
  amount: number,
  transactionId: string,
) => {
  const payment = await Payment.create({
    order: orderId,

    user: TEST_USER_ID,

    amount,

    currency: 'BDT',

    gateway: 'sslcommerz',

    status: 'pending',

    transactionId,

    initiatedAt: new Date(),
  });

  createdPaymentIds.push(payment._id);

  return payment;
};

/*
 * ============================================================
 * TEST RUNNER
 * ============================================================
 */

const run = async () => {
  await mongoose.connect(MONGODB_URI);

  console.log('MongoDB connected.');

  try {
    /*
     * ========================================================
     * TEST 1
     * Successful payment should:
     *
     * Payment  -> paid
     * Order    -> confirmed
     * ========================================================
     */

    console.log('\n========================================');
    console.log('TEST 1 — Successful Payment Confirmation');
    console.log('========================================');

    const order = await createTestOrder({
      totalAmount: 1000,
    });

    const payment = await createTestPayment(order._id, 1000, `TEST-TXN-${Date.now()}`);

    const gateway = createFakeGateway({
      success: true,

      amount: 1000,

      transactionId: payment.transactionId!,

      gatewayTransactionId: 'TEST-VAL-001',
    });

    const result = await processPaymentCallback(payment.transactionId!, 'TEST-VAL-001', gateway);

    assert(result.success === true, 'Payment verification should succeed');

    const updatedPayment = await Payment.findById(payment._id);

    const updatedOrder = await Order.findById(order._id);

    assert(updatedPayment, 'Updated payment should exist');

    assert(updatedOrder, 'Updated order should exist');

    assert(updatedPayment!.status === 'paid', 'Payment should become paid');

    assert(
      updatedPayment!.gatewayTransactionId === 'TEST-VAL-001',
      'Gateway transaction ID should be stored',
    );

    assert(updatedPayment!.paidAt instanceof Date, 'Payment paidAt should be set');

    assert(updatedOrder!.status === 'confirmed', 'Order should become confirmed');

    const confirmationEvent = updatedOrder!.trackingHistory.find(
      (event) => event.status === 'confirmed',
    );

    assert(confirmationEvent, 'Order should contain confirmed tracking event');

    assert(
      confirmationEvent!.source === 'SYSTEM',
      'Payment confirmation should create SYSTEM tracking event',
    );

    console.log('PASS: Payment and order were confirmed successfully');

    /*
     * ========================================================
     * TEST 2
     * Duplicate callback must be idempotent.
     *
     * No second confirmation should happen.
     * ========================================================
     */

    console.log('\n========================================');
    console.log('TEST 2 — Duplicate Callback Idempotency');
    console.log('========================================');

    const historyLengthBeforeDuplicate = updatedOrder!.trackingHistory.length;

    const duplicateResult = await processPaymentCallback(
      payment.transactionId!,
      'TEST-VAL-001',
      gateway,
    );

    assert(duplicateResult.success === true, 'Duplicate callback should remain successful');

    const duplicatePayment = await Payment.findById(payment._id);

    const duplicateOrder = await Order.findById(order._id);

    assert(duplicatePayment!.status === 'paid', 'Duplicate callback must keep payment paid');

    assert(duplicateOrder!.status === 'confirmed', 'Duplicate callback must keep order confirmed');

    assert(
      duplicateOrder!.trackingHistory.length === historyLengthBeforeDuplicate,
      'Duplicate callback must not add another tracking event',
    );

    console.log('PASS: Duplicate callback is idempotent');

    /*
     * ========================================================
     * TEST 3
     * Payment amount mismatch.
     *
     * Payment remains pending.
     * Order remains pending.
     * ========================================================
     */

    console.log('\n========================================');
    console.log('TEST 3 — Payment Amount Mismatch');
    console.log('========================================');

    const mismatchOrder = await createTestOrder({
      totalAmount: 1500,
    });

    const mismatchPayment = await createTestPayment(
      mismatchOrder._id,
      1500,
      `TEST-MISMATCH-${Date.now()}`,
    );

    const mismatchGateway = createFakeGateway({
      success: true,

      amount: 999,

      transactionId: mismatchPayment.transactionId!,

      gatewayTransactionId: 'TEST-VAL-MISMATCH',
    });

    await expectError(
      () =>
        processPaymentCallback(
          mismatchPayment.transactionId!,
          'TEST-VAL-MISMATCH',
          mismatchGateway,
        ),
      'PAYMENT_AMOUNT_MISMATCH',
    );

    const mismatchPaymentAfter = await Payment.findById(mismatchPayment._id);

    const mismatchOrderAfter = await Order.findById(mismatchOrder._id);

    assert(mismatchPaymentAfter!.status === 'pending', 'Amount mismatch must keep payment pending');

    assert(mismatchOrderAfter!.status === 'pending', 'Amount mismatch must keep order pending');

    console.log('PASS: Payment amount mismatch rejected safely');

    /*
     * ========================================================
     * TEST 4
     * Gateway verification failure.
     *
     * Payment becomes failed.
     * Order remains pending.
     * ========================================================
     */

    console.log('\n========================================');
    console.log('TEST 4 — Gateway Verification Failure');
    console.log('========================================');

    const failedOrder = await createTestOrder({
      totalAmount: 2000,
    });

    const failedPayment = await createTestPayment(
      failedOrder._id,
      2000,
      `TEST-FAILED-${Date.now()}`,
    );

    const failedGateway = createFakeGateway({
      success: false,

      amount: 2000,

      transactionId: failedPayment.transactionId!,

      gatewayTransactionId: 'TEST-VAL-FAILED',
    });

    await expectError(
      () => processPaymentCallback(failedPayment.transactionId!, 'TEST-VAL-FAILED', failedGateway),
      'PAYMENT_VERIFICATION_FAILED',
    );

    const failedPaymentAfter = await Payment.findById(failedPayment._id);

    const failedOrderAfter = await Order.findById(failedOrder._id);

    assert(
      failedPaymentAfter!.status === 'failed',
      'Failed gateway verification should mark payment failed',
    );

    assert(failedOrderAfter!.status === 'pending', 'Failed payment must not confirm order');

    console.log('PASS: Failed gateway verification handled correctly');

    /*
     * ========================================================
     * TEST 5
     * Already-paid payment must be idempotent.
     * ========================================================
     */

    console.log('\n========================================');
    console.log('TEST 5 — Already Paid Payment');
    console.log('========================================');

    const paidOrder = await createTestOrder({
      totalAmount: 2500,
    });

    const paidPayment = await createTestPayment(paidOrder._id, 2500, `TEST-PAID-${Date.now()}`);

    paidPayment.status = 'paid';

    paidPayment.gatewayTransactionId = 'TEST-ALREADY-PAID';

    paidPayment.paidAt = new Date();

    await paidPayment.save();

    const alreadyPaidGateway = createFakeGateway({
      success: true,

      amount: 2500,

      transactionId: paidPayment.transactionId!,

      gatewayTransactionId: 'TEST-ALREADY-PAID',
    });

    const alreadyPaidResult = await processPaymentCallback(
      paidPayment.transactionId!,
      'TEST-ALREADY-PAID',
      alreadyPaidGateway,
    );

    assert(alreadyPaidResult.success === true, 'Already-paid callback should return success');

    const alreadyPaidPaymentAfter = await Payment.findById(paidPayment._id);

    assert(alreadyPaidPaymentAfter!.status === 'paid', 'Already-paid payment must remain paid');

    console.log('PASS: Already-paid payment handled idempotently');

    /*
     * ========================================================
     * FINAL RESULT
     * ========================================================
     */

    console.log('\n========================================');
    console.log('FINAL RESULT');
    console.log('========================================');

    console.log('All Payment runtime integration tests passed.');
  } finally {
    /*
     * ========================================================
     * CLEANUP
     * ========================================================
     */

    await Payment.deleteMany({
      _id: {
        $in: createdPaymentIds,
      },
    });

    await Order.deleteMany({
      _id: {
        $in: createdOrderIds,
      },
    });

    console.log('\nTemporary payment test data cleaned up.');

    await mongoose.disconnect();

    console.log('MongoDB disconnected.');
  }
};

run().catch((error) => {
  console.error('\nPayment runtime test FAILED.');

  console.error(error instanceof Error ? error.message : error);

  process.exitCode = 1;
});
