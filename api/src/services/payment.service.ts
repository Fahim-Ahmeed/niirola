import mongoose, { Types } from 'mongoose';

import { Order, Payment } from '../models';

import { confirmOrderWithSession } from './order.service';
import { triggerShippingAssignmentAfterOrderConfirmation } from './shipping-assignment-trigger.service';
import { getStorefrontSettings } from './storefront-settings.service';
import { PaymentGateway, PaymentVerifyResult } from './payment/gateways/payment.gateway';

/*
 * ============================================================
 * PAYMENT TYPES
 * ============================================================
 */

type OrderPaymentMethod = 'COD' | 'SSLCOMMERZ' | 'BKASH';

type PaymentType = 'FULL_PAYMENT' | 'COD_ADVANCE';

/*
 * ============================================================
 * PAYMENT METHOD / GATEWAY HELPERS
 * ============================================================
 */

const getExpectedGateway = (paymentMethod: OrderPaymentMethod): 'sslcommerz' | 'bkash' | null => {
  switch (paymentMethod) {
    case 'SSLCOMMERZ':
      return 'sslcommerz';

    case 'BKASH':
      return 'bkash';

    case 'COD':
      return null;

    default:
      return null;
  }
};

const validateGatewayForOrder = (paymentMethod: string, gateway: PaymentGateway): void => {
  const expectedGateway = getExpectedGateway(paymentMethod as OrderPaymentMethod);

  /*
   * COD does not use a payment gateway directly.
   *
   * COD with advance is handled separately because the Order
   * payment method remains COD while the advance itself is
   * collected through an online gateway.
   */
  if (paymentMethod !== 'COD' && !expectedGateway) {
    throw new Error('PAYMENT_GATEWAY_NOT_ALLOWED');
  }

  /*
   * Full online payment:
   *
   * Gateway must match the Order payment method.
   */
  if (paymentMethod !== 'COD' && gateway.name !== expectedGateway) {
    throw new Error('PAYMENT_GATEWAY_MISMATCH');
  }
};

/*
 * ============================================================
 * PAYMENT TYPE / AMOUNT HELPERS
 * ============================================================
 */

/*
 * Determines whether a COD order requires an online advance.
 *
 * A valid COD advance must satisfy:
 *
 *   0 < advanceAmount < totalAmount
 *
 * Therefore there must always be a positive remaining COD amount.
 */
const isCodAdvancePayment = (order: {
  paymentMethod: string;
  advanceAmount: number;
  codAmount: number;
  totalAmount: number;
}): boolean => {
  return (
    order.paymentMethod === 'COD' &&
    order.advanceAmount > 0 &&
    order.advanceAmount < order.totalAmount &&
    order.codAmount > 0
  );
};

const getExpectedPaymentType = (order: {
  paymentMethod: string;
  advanceAmount: number;
  codAmount: number;
  totalAmount: number;
}): PaymentType => {
  if (order.paymentMethod === 'COD') {
    if (isCodAdvancePayment(order)) {
      return 'COD_ADVANCE';
    }

    throw new Error('PAYMENT_GATEWAY_NOT_ALLOWED');
  }

  if (order.paymentMethod === 'SSLCOMMERZ' || order.paymentMethod === 'BKASH') {
    return 'FULL_PAYMENT';
  }

  throw new Error('INVALID_PAYMENT_METHOD');
};

/*
 * Determines the amount that should be sent to the gateway.
 *
 * COD + advance:
 *   gateway receives advanceAmount
 *
 * SSLCOMMERZ / BKASH:
 *   gateway receives totalAmount
 */
const getPayableAmount = (order: {
  paymentMethod: string;
  advanceAmount: number;
  totalAmount: number;
}): number => {
  if (order.paymentMethod === 'COD' && order.advanceAmount > 0) {
    /*
     * 100% COD advance is invalid.
     */
    if (order.advanceAmount >= order.totalAmount) {
      throw new Error('INVALID_COD_ADVANCE_AMOUNT');
    }

    return order.advanceAmount;
  }

  if (order.paymentMethod === 'SSLCOMMERZ' || order.paymentMethod === 'BKASH') {
    return order.totalAmount;
  }

  throw new Error('ORDER_NOT_PAYABLE');
};

/*
 * ============================================================
 * AMOUNT HELPERS
 * ============================================================
 */

const roundAmount = (amount: number): number => {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
};

/*
 * ============================================================
 * ORDER PAYMENT AMOUNT VALIDATION
 * ============================================================
 *
 * Validates that the stored Order amount structure is internally
 * consistent before initiating or completing payment.
 */
const validateOrderPaymentAmounts = (order: {
  paymentMethod: string;
  totalAmount: number;
  advanceAmount: number;
  paidAmount: number;
  codAmount: number;
}): void => {
  if (!Number.isFinite(order.totalAmount) || order.totalAmount <= 0) {
    throw new Error('INVALID_ORDER_PAYMENT_AMOUNT');
  }

  if (!Number.isFinite(order.advanceAmount) || order.advanceAmount < 0) {
    throw new Error('INVALID_ORDER_ADVANCE_AMOUNT');
  }

  if (!Number.isFinite(order.paidAmount) || order.paidAmount < 0) {
    throw new Error('INVALID_ORDER_PAID_AMOUNT');
  }

  if (!Number.isFinite(order.codAmount) || order.codAmount < 0) {
    throw new Error('INVALID_ORDER_COD_AMOUNT');
  }

  /*
   * Paid amount can never exceed the order total.
   */
  if (order.paidAmount > order.totalAmount) {
    throw new Error('INVALID_ORDER_PAID_AMOUNT');
  }

  /*
   * ----------------------------------------------------------
   * Full online payment
   * ----------------------------------------------------------
   */

  if (order.paymentMethod === 'SSLCOMMERZ' || order.paymentMethod === 'BKASH') {
    if (order.advanceAmount !== 0 || order.codAmount !== 0) {
      throw new Error('INVALID_ONLINE_PAYMENT_AMOUNT');
    }

    return;
  }

  /*
   * ----------------------------------------------------------
   * COD
   * ----------------------------------------------------------
   */

  if (order.paymentMethod === 'COD') {
    /*
     * No 100% advance.
     *
     * If advanceAmount === 0 this is normal COD.
     */
    if (order.advanceAmount < 0 || order.advanceAmount >= order.totalAmount) {
      throw new Error('INVALID_COD_ADVANCE_AMOUNT');
    }

    const expectedCodAmount = roundAmount(order.totalAmount - order.advanceAmount);

    if (order.codAmount !== expectedCodAmount) {
      throw new Error('INVALID_COD_AMOUNT');
    }

    /*
     * If an advance exists, remaining COD must be positive.
     */
    if (order.advanceAmount > 0 && order.codAmount <= 0) {
      throw new Error('INVALID_COD_AMOUNT');
    }

    return;
  }

  throw new Error('INVALID_PAYMENT_METHOD');
};

/*
 * ============================================================
 * PAYMENT DOCUMENT VALIDATION
 * ============================================================
 */

const validatePaymentAgainstOrder = (
  payment: {
    paymentType: string;
    amount: number;
    gateway: string;
  },
  order: {
    paymentMethod: string;
    totalAmount: number;
    advanceAmount: number;
    codAmount: number;
  },
): void => {
  const expectedPaymentType = getExpectedPaymentType(order);

  if (payment.paymentType !== expectedPaymentType) {
    throw new Error('PAYMENT_TYPE_MISMATCH');
  }

  const expectedAmount = getPayableAmount(order);

  if (payment.amount !== expectedAmount) {
    throw new Error('PAYMENT_AMOUNT_MISMATCH');
  }

  if (order.paymentMethod !== 'COD') {
    const expectedGateway = getExpectedGateway(order.paymentMethod as OrderPaymentMethod);

    if (!expectedGateway || payment.gateway !== expectedGateway) {
      throw new Error('PAYMENT_GATEWAY_MISMATCH');
    }
  }
};

/*
 * ============================================================
 * INITIATE PAYMENT
 * ============================================================
 */

export const initiatePayment = async (userId: string, orderId: string, gateway: PaymentGateway) => {
  /*
   * 1. Validate user ID
   */
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  /*
   * 2. Validate order ID
   */
  if (!Types.ObjectId.isValid(orderId)) {
    throw new Error('INVALID_ORDER_ID');
  }

  /*
   * 3. Find user's order
   */
  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  });

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  /*
   * 4. Order must be pending.
   */
  if (order.status !== 'pending') {
    throw new Error('ORDER_NOT_PAYABLE');
  }

  /*
   * 5. Validate stored order amounts.
   */
  validateOrderPaymentAmounts(order);

  /*
   * 6. Determine payment type.
   *
   * COD without advance is not payable online.
   */
  const paymentType = getExpectedPaymentType(order);

  /*
   * 7. Validate gateway.
   *
   * COD advance may use an online gateway even though the
   * Order paymentMethod remains COD.
   *
   * At this point gateway is responsible for the actual
   * advance collection.
   */
  if (order.paymentMethod !== 'COD') {
    validateGatewayForOrder(order.paymentMethod, gateway);
  }

  /*
   * COD advance requires an online gateway.
   */
  if (order.paymentMethod === 'COD' && paymentType !== 'COD_ADVANCE') {
    throw new Error('PAYMENT_GATEWAY_NOT_ALLOWED');
  }

  /*
   * 8. Determine payable amount.
   */
  const payableAmount = getPayableAmount(order);

  if (payableAmount <= 0) {
    throw new Error('ORDER_NOT_PAYABLE');
  }

  /*
   * 9. Validate customer email.
   *
   * Order stores an immutable shipping-address snapshot.
   */
  const customerEmail = order.shippingAddress.email?.trim();

  if (!customerEmail) {
    throw new Error('CUSTOMER_EMAIL_REQUIRED');
  }

  /*
   * 10. Check existing Payment.
   *
   * One order has one Payment document.
   */
  const existingPayment = await Payment.findOne({
    order: order._id,
  });

  /*
   * Existing payment handling.
   */
  if (existingPayment) {
    /*
     * Already paid.
     */
    if (existingPayment.status === 'paid') {
      throw new Error('ORDER_ALREADY_PAID');
    }

    /*
     * Payment currently in progress.
     */
    if (existingPayment.status === 'pending') {
      throw new Error('PAYMENT_ALREADY_INITIATED');
    }

    /*
     * Failed or cancelled payment can be retried.
     */
    if (existingPayment.status === 'failed' || existingPayment.status === 'cancelled') {
  existingPayment.status = 'pending';

  existingPayment.paymentType = paymentType;

  existingPayment.gateway = gateway.name;

  existingPayment.amount = payableAmount;

  existingPayment.currency = 'BDT';

  existingPayment.transactionId = undefined;

  existingPayment.gatewayTransactionId = undefined;

  existingPayment.gatewayResponse = undefined;

  existingPayment.paidAt = undefined;

  existingPayment.initiatedAt = new Date();

  /*
   * New payment attempt started.
   *
   * Order-level payment state returns to unpaid until
   * the new transaction is successfully completed.
   */
  order.paymentStatus = 'unpaid';

  await existingPayment.save();

  await order.save();
}
  }

  /*
   * 11. Create or reuse Payment.
   */
  let payment;

  if (existingPayment) {
    payment = existingPayment;
  } else {
    payment = await Payment.create({
      order: order._id,

      user: userId,

      paymentType,

      amount: payableAmount,

      currency: 'BDT',

      gateway: gateway.name,

      status: 'pending',

      initiatedAt: new Date(),
    });
  }

  /*
   * Final consistency check before calling the gateway.
   */
  validatePaymentAgainstOrder(payment, order);

  try {
    /*
     * 12. Initiate payment through gateway.
     */
    const paymentResult = await gateway.initiatePayment({
      paymentId: payment._id.toString(),

      orderId: order._id.toString(),

      amount: payableAmount,

      currency: 'BDT',

      customerName: [order.shippingAddress.firstName, order.shippingAddress.lastName]
        .filter(Boolean)
        .join(' '),

      customerEmail,

      customerPhone: order.shippingAddress.phone,
    });

    /*
     * 13. Store internal transaction ID.
     */
    if (paymentResult.transactionId) {
      payment.transactionId = paymentResult.transactionId;

      await payment.save();
    }

    /*
     * 14. Return gateway result.
     */
    return paymentResult;
  } catch (error) {
    /*
     * Gateway initiation failed.
     *
     * First attempt:
     * remove newly created Payment.
     *
     * Retry attempt:
     * keep Payment document and mark it failed.
     */
    if (!existingPayment) {
      await Payment.deleteOne({
        _id: payment._id,
      });
    } else {
      payment.status = 'failed';

      await payment.save();
    }

    throw error;
  }
};

/*
 * ============================================================
 * PROCESS SUCCESS CALLBACK / IPN
 * ============================================================
 *
 * This is the authoritative payment verification path.
 *
 * SSLCommerz callback supplies:
 *
 *   tran_id = internal Niirola transaction ID
 *   val_id  = SSLCommerz gateway validation ID
 *
 * The gateway adapter verifies val_id and returns the internal
 * transaction ID as part of the verification result.
 */
export const processPaymentCallback = async (
  transactionId: string,
  gatewayTransactionId: string,
  gateway: PaymentGateway,
): Promise<PaymentVerifyResult> => {
  const normalizedTransactionId = transactionId?.trim();

  const normalizedGatewayTransactionId = gatewayTransactionId?.trim();

  if (!normalizedTransactionId) {
    throw new Error('INVALID_TRANSACTION_ID');
  }

  if (!normalizedGatewayTransactionId) {
    throw new Error('INVALID_GATEWAY_TRANSACTION_ID');
  }

  /*
   * 1. Find internal Payment.
   */
  const payment = await Payment.findOne({
    transactionId: normalizedTransactionId,
  });

  if (!payment) {
    throw new Error('PAYMENT_NOT_FOUND');
  }

  /*
   * 2. Verify callback gateway matches
   *    stored gateway.
   */
  if (payment.gateway !== gateway.name) {
    throw new Error('PAYMENT_GATEWAY_MISMATCH');
  }

  /*
   * 3. Idempotency.
   *
   * If another callback already completed
   * the payment, do not process it again.
   */
  if (payment.status === 'paid') {
    return {
      success: true,

      transactionId: payment.transactionId ?? undefined,

      gatewayTransactionId: payment.gatewayTransactionId ?? undefined,

      amount: payment.amount,

      currency: payment.currency,

      rawResponse: payment.gatewayResponse,
    };
  }

  /*
   * 4. Payment must still be pending.
   */
  if (payment.status !== 'pending') {
    throw new Error('PAYMENT_STATUS_INVALID');
  }

  /*
   * 5. Find related Order.
   */
  const order = await Order.findById(payment.order);

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  /*
   * 6. Validate Order payment amounts.
   */
  validateOrderPaymentAmounts(order);

  /*
   * 7. Validate payment against Order.
   */
  validatePaymentAgainstOrder(payment, order);

  /*
   * 8. Validate Order payment method.
   */
  if (order.paymentMethod !== 'COD') {
    validateGatewayForOrder(order.paymentMethod, gateway);
  }

  /*
   * 9. Order must still be pending.
   */
  if (order.status !== 'pending') {
    throw new Error('ORDER_NOT_PAYABLE');
  }

  /*
   * 10. Verify payment directly with gateway.
   *
   * For SSLCommerz:
   *
   * gatewayTransactionId = val_id
   */
  const verification = await gateway.verifyPayment(normalizedGatewayTransactionId);

  /*
   * 11. Gateway verification failed.
   */
  if (!verification.success) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 12. Verify internal transaction ID.
   *
   * The gateway response must correspond to
   * the Payment document that received the callback.
   */
  if (verification.transactionId && verification.transactionId !== payment.transactionId) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 13. Verify gateway transaction ID.
   *
   * If the gateway returns its transaction ID,
   * it must correspond to the callback value.
   */
  if (
    verification.gatewayTransactionId &&
    verification.gatewayTransactionId !== normalizedGatewayTransactionId
  ) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 14. Verify amount.
   */
  if (verification.amount !== undefined && verification.amount !== payment.amount) {
    throw new Error('PAYMENT_AMOUNT_MISMATCH');
  }

  /*
   * 15. Verify currency.
   */
  if (
    verification.currency &&
    verification.currency.toUpperCase() !== payment.currency.toUpperCase()
  ) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 16. Complete payment atomically.
   */
  return completePaymentTransaction(payment._id, verification, payment.user.toString());
};

/*
 * ============================================================
 * COMPLETE PAYMENT TRANSACTION
 * ============================================================
 *
 * Shared internal function used by:
 *
 * - processPaymentCallback()
 *
 * Responsibilities:
 *
 * Payment → paid
 *
 * Order:
 *   pending → confirmed
 *
 * AND:
 *
 * Order.paidAmount
 * Order.codAmount
 *
 * are updated according to the payment type.
 *
 * Payment + Order changes remain inside one
 * MongoDB transaction.
 */
const completePaymentTransaction = async (
  paymentId: Types.ObjectId,
  verification: PaymentVerifyResult,
  userId: string,
): Promise<PaymentVerifyResult> => {
  const session = await mongoose.startSession();

  try {
    const transactionResult = await session.withTransaction(
      async () => {
        /*
         * 1. Re-fetch Payment inside transaction.
         */
        const currentPayment = await Payment.findOne({
          _id: paymentId,
          user: userId,
        }).session(session);

        if (!currentPayment) {
          throw new Error('PAYMENT_NOT_FOUND');
        }

        /*
         * 2. Idempotency protection.
         */
        if (currentPayment.status === 'paid') {
          return {
            orderConfirmed: false,
            orderId: currentPayment.order,
          };
        }

        /*
         * Payment must still be pending.
         */
        if (currentPayment.status !== 'pending') {
          throw new Error('PAYMENT_STATUS_INVALID');
        }

        /*
         * 3. Re-fetch Order inside transaction.
         */
        const currentOrder = await Order.findOne({
          _id: currentPayment.order,
          user: currentPayment.user,
        }).session(session);

        if (!currentOrder) {
          throw new Error('ORDER_NOT_FOUND');
        }

        /*
         * 4. Validate Order payment amounts.
         */
        validateOrderPaymentAmounts(currentOrder);

        /*
         * 5. Validate Payment against Order.
         */
        validatePaymentAgainstOrder(
          currentPayment,
          currentOrder,
        );

        /*
         * 6. Validate gateway.
         */
        if (currentOrder.paymentMethod !== 'COD') {
          validateGatewayForOrder(
            currentOrder.paymentMethod,
            {
              name: currentPayment.gateway,
            } as PaymentGateway,
          );
        }

        /*
         * 7. Order must still be pending.
         */
        if (currentOrder.status !== 'pending') {
          throw new Error('ORDER_NOT_PAYABLE');
        }

        /*
         * 8. Determine expected payment amount.
         */
        const expectedAmount = getPayableAmount(currentOrder);

        if (currentPayment.amount !== expectedAmount) {
          throw new Error('PAYMENT_AMOUNT_MISMATCH');
        }

        /*
         * 9. Verify gateway amount again
         *    inside transaction.
         */
        if (
          verification.amount !== undefined &&
          verification.amount !== currentPayment.amount
        ) {
          throw new Error('PAYMENT_AMOUNT_MISMATCH');
        }

        /*
         * 10. Verify gateway currency again
         *     inside transaction.
         */
        if (
          verification.currency &&
          verification.currency.toUpperCase() !==
            currentPayment.currency.toUpperCase()
        ) {
          throw new Error('PAYMENT_VERIFICATION_FAILED');
        }

        /*
         * 11. Verify internal transaction ID.
         */
        if (
          verification.transactionId &&
          verification.transactionId !==
            currentPayment.transactionId
        ) {
          throw new Error('PAYMENT_VERIFICATION_FAILED');
        }

        /*
         * 12. Mark Payment as paid.
         */
        currentPayment.status = 'paid';

        currentPayment.gatewayTransactionId =
          verification.gatewayTransactionId ?? undefined;

        currentPayment.gatewayResponse =
          verification.rawResponse;

        currentPayment.paidAt = new Date();

        await currentPayment.save({
          session,
        });

        /*
         * 13. Update Order payment amounts.
         */
        if (currentOrder.paymentMethod === 'COD') {
          /*
           * Only COD_ADVANCE can reach this path.
           */
          if (
            currentPayment.paymentType !==
            'COD_ADVANCE'
          ) {
            throw new Error('PAYMENT_TYPE_MISMATCH');
          }

          if (
            currentPayment.amount !==
            currentOrder.advanceAmount
          ) {
            throw new Error('PAYMENT_AMOUNT_MISMATCH');
          }

          currentOrder.paidAmount =
            currentPayment.amount;

          currentOrder.codAmount = roundAmount(
            currentOrder.totalAmount -
              currentOrder.paidAmount,
          );

          if (currentOrder.codAmount <= 0) {
            throw new Error('INVALID_COD_AMOUNT');
          }

          currentOrder.paymentStatus =
            'partially_paid';
        } else {
          /*
           * SSLCOMMERZ / BKASH are
           * full-payment methods.
           */
          if (
            currentPayment.paymentType !==
            'FULL_PAYMENT'
          ) {
            throw new Error('PAYMENT_TYPE_MISMATCH');
          }

          if (
            currentPayment.amount !==
            currentOrder.totalAmount
          ) {
            throw new Error('PAYMENT_AMOUNT_MISMATCH');
          }

          currentOrder.paidAmount =
            currentPayment.amount;

          currentOrder.codAmount = 0;

          currentOrder.paymentStatus = 'paid';
        }

        await currentOrder.save({
          session,
        });

        /*
         * ========================================================
         * 14. ORDER CONFIRMATION POLICY
         * ========================================================
         */

        let orderConfirmed = false;

        if (currentOrder.paymentMethod !== 'COD') {
          /*
           * Full online payment is fully paid.
           */
          await confirmOrderWithSession(
            currentOrder._id.toString(),
            session,
          );

          orderConfirmed = true;
        } else {
          /*
           * COD + advance payment.
           *
           * Confirmation depends on the global storefront
           * order setting.
           */
          const storefrontSettings =
            await getStorefrontSettings();

          const codConfirmationMode =
            storefrontSettings.orderSettings
              ?.codConfirmationMode ?? 'AUTO';

          if (codConfirmationMode === 'AUTO') {
            await confirmOrderWithSession(
              currentOrder._id.toString(),
              session,
            );

            orderConfirmed = true;
          }
        }

        return {
          orderConfirmed,
          orderId: currentOrder._id,
        };
      },
    );

    /*
     * ========================================================
     * 15. SHIPPING ASSIGNMENT
     * ========================================================
     *
     * This must happen ONLY after the transaction
     * successfully commits.
     *
     * It must NOT run inside withTransaction().
     */
    if (
      transactionResult.orderConfirmed &&
      transactionResult.orderId
    ) {
      void triggerShippingAssignmentAfterOrderConfirmation(
        transactionResult.orderId.toString(),
      );
    }

    return verification;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * FAILED PAYMENT
 * ============================================================
 *
 * Uses an atomic conditional update so a success callback cannot
 * race with this operation and turn an already-paid payment into
 * failed.
 */
export const processFailedPayment = async (transactionId: string): Promise<void> => {
  const normalizedTransactionId = transactionId?.trim();

  if (!normalizedTransactionId) {
    throw new Error('INVALID_TRANSACTION_ID');
  }

  /*
   * Atomically transition:
   *
   * pending → failed
   */
const result = await Payment.updateOne(
  {
    transactionId: normalizedTransactionId,
    status: 'pending',
  },
  {
    $set: {
      status: 'failed',
    },
  },
);

if (result.modifiedCount === 1) {
  /*
   * Payment transaction failed.
   *
   * Reflect the latest payment outcome on the Order.
   */
  const payment = await Payment.findOne({
    transactionId: normalizedTransactionId,
  }).select('order');

  if (payment) {
    await Order.updateOne(
      {
        _id: payment.order,
        status: 'pending',
      },
      {
        $set: {
          paymentStatus: 'failed',
        },
      },
    );
  }

  return;
}

  /*
   * No pending payment was updated.
   *
   * Inspect current state.
   */
  const payment = await Payment.findOne({
    transactionId: normalizedTransactionId,
  }).select('status');

  if (!payment) {
    throw new Error('PAYMENT_NOT_FOUND');
  }

  /*
   * Paid payment cannot become failed.
   */
  if (payment.status === 'paid') {
    throw new Error('PAYMENT_ALREADY_COMPLETED');
  }

  /*
   * Duplicate failed callback is safe.
   */
  if (payment.status === 'failed') {
    return;
  }

  throw new Error('PAYMENT_STATUS_INVALID');
};

/*
 * ============================================================
 * CANCELLED PAYMENT
 * ============================================================
 *
 * Uses an atomic conditional update so a success callback cannot
 * race with this operation and turn an already-paid payment into
 * cancelled.
 */
export const processCancelledPayment = async (transactionId: string): Promise<void> => {
  const normalizedTransactionId = transactionId?.trim();

  if (!normalizedTransactionId) {
    throw new Error('INVALID_TRANSACTION_ID');
  }

  /*
   * Atomically transition:
   *
   * pending → cancelled
   */
  const result = await Payment.updateOne(
    {
      transactionId: normalizedTransactionId,
      status: 'pending',
    },
    {
      $set: {
        status: 'cancelled',
      },
    },
  );

  if (result.modifiedCount === 1) {
    return;
  }

  /*
   * No pending payment was updated.
   */
  const payment = await Payment.findOne({
    transactionId: normalizedTransactionId,
  }).select('status');

  if (!payment) {
    throw new Error('PAYMENT_NOT_FOUND');
  }

  /*
   * Paid payment cannot become cancelled.
   */
  if (payment.status === 'paid') {
    throw new Error('PAYMENT_ALREADY_COMPLETED');
  }

  /*
   * Duplicate cancelled callback is safe.
   */
  if (payment.status === 'cancelled') {
    return;
  }

  throw new Error('PAYMENT_STATUS_INVALID');
};

/*
 * ============================================================
 * GET PAYMENT BY TRANSACTION ID
 * ============================================================
 */

export const getPaymentByTransactionId = async (userId: string, transactionId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  const normalizedTransactionId = transactionId?.trim();

  if (!normalizedTransactionId) {
    throw new Error('INVALID_TRANSACTION_ID');
  }

const payment = await Payment.findOne({
  transactionId: normalizedTransactionId,
  user: userId,
}).lean();

if (!payment) {
  throw new Error('PAYMENT_NOT_FOUND');
}

const order = await Order.findOne({
  _id: payment.order,
  user: userId,
})
  .select('orderNumber')
  .lean();

if (!order) {
  throw new Error('ORDER_NOT_FOUND');
}
  if (!payment) {
    throw new Error('PAYMENT_NOT_FOUND');
  }

 return {
  status: payment.status,

  paymentType: payment.paymentType,

  transactionId: payment.transactionId,

  gatewayTransactionId: payment.gatewayTransactionId,

  amount: payment.amount,

  currency: payment.currency,

  gateway: payment.gateway,

  orderNumber: order.orderNumber,

  paidAt: payment.paidAt,
};
};
