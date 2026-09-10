import mongoose, { Types } from 'mongoose';

import { Cart, Order, Payment, ProductVariant } from '../models';

import {
  PaymentGateway,
  PaymentInitResult,
  PaymentVerifyResult,
} from './payment/gateways/payment.gateway';

/*
 * ============================================================
 * INITIATE PAYMENT
 * ============================================================
 */

export const initiatePayment = async (
  userId: string,
  orderId: string,
  gateway: PaymentGateway,
): Promise<PaymentInitResult> => {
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
   * 4. Order must be pending
   */
  if (order.status !== 'pending') {
    throw new Error('ORDER_NOT_PAYABLE');
  }

  /*
   * 5. Validate customer email
   *
   * Order stores an immutable shipping-address snapshot.
   * Payment gateway requires a string email.
   */

  const customerEmail = order.shippingAddress.email?.trim();

  if (!customerEmail) {
    throw new Error('CUSTOMER_EMAIL_REQUIRED');
  }

  /*
   * 6. Check existing payment
   */
  const existingPayment = await Payment.findOne({
    order: order._id,
  });

  /*
   * Existing payment handling
   */
  if (existingPayment) {
    /*
     * Already paid
     */
    if (existingPayment.status === 'paid') {
      throw new Error('ORDER_ALREADY_PAID');
    }

    /*
     * Payment currently in progress
     */
    if (existingPayment.status === 'pending') {
      throw new Error('PAYMENT_ALREADY_INITIATED');
    }

    /*
     * Failed or cancelled payment can be retried.
     *
     * We reuse the same Payment document because
     * one order has only one Payment document.
     */
    if (existingPayment.status === 'failed' || existingPayment.status === 'cancelled') {
      existingPayment.status = 'pending';

      existingPayment.gateway = gateway.name;

      existingPayment.amount = order.totalAmount;

      existingPayment.currency = 'BDT';

      existingPayment.transactionId = undefined;

      existingPayment.gatewayTransactionId = undefined;

      existingPayment.gatewayResponse = undefined;

      existingPayment.paidAt = undefined;

      existingPayment.initiatedAt = new Date();

      await existingPayment.save();
    }
  }

  /*
   * 7. Create or reuse payment
   */
  let payment;

  if (existingPayment) {
    payment = existingPayment;
  } else {
    payment = await Payment.create({
      order: order._id,

      user: userId,

      amount: order.totalAmount,

      currency: 'BDT',

      gateway: gateway.name,

      status: 'pending',
    });
  }

  try {
    /*
     * 8. Initiate payment through gateway
     */
    const paymentResult = await gateway.initiatePayment({
      paymentId: payment._id.toString(),

      orderId: order._id.toString(),

      amount: order.totalAmount,

      currency: 'BDT',

      customerName: `${order.shippingAddress.firstName} ${order.shippingAddress.lastName}`.trim(),

      customerEmail,

      customerPhone: order.shippingAddress.phone,
    });

    /*
     * 9. Store gateway transaction ID
     */
    if (paymentResult.transactionId) {
      payment.transactionId = paymentResult.transactionId;

      await payment.save();
    }

    /*
     * 10. Return payment result
     */
    return paymentResult;
  } catch (error) {
    /*
     * Gateway initiation failed.
     *
     * If this was the first payment attempt,
     * remove the newly created payment document.
     *
     * If this was a retry,
     * keep the payment document and mark it failed.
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
 * VERIFY PAYMENT
 * ============================================================
 *
 * Customer-authenticated verification endpoint.
 *
 * This is useful when the frontend explicitly asks
 * the backend to verify a payment.
 */

export const verifyPayment = async (
  userId: string,
  paymentId: string,
  gateway: PaymentGateway,
): Promise<PaymentVerifyResult> => {
  /*
   * 1. Validate user ID
   */
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  /*
   * 2. Validate payment ID
   */
  if (!Types.ObjectId.isValid(paymentId)) {
    throw new Error('INVALID_PAYMENT_ID');
  }

  /*
   * 3. Find user's payment
   */
  const payment = await Payment.findOne({
    _id: paymentId,
    user: userId,
  });

  if (!payment) {
    throw new Error('PAYMENT_NOT_FOUND');
  }

  /*
   * 4. Already paid
   */
  if (payment.status === 'paid') {
    throw new Error('PAYMENT_ALREADY_COMPLETED');
  }

  /*
   * 5. Find related order
   */
  const order = await Order.findOne({
    _id: payment.order,
    user: userId,
  });

  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }

  /*
   * 6. Order must be pending
   */
  if (order.status !== 'pending') {
    throw new Error('ORDER_NOT_PAYABLE');
  }

  /*
   * 7. Payment must have transaction ID
   */
  if (!payment.transactionId) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 8. Verify payment through gateway
   */
  const verification = await gateway.verifyPayment(payment.transactionId);

  /*
   * 9. Gateway verification failed
   */
  if (!verification.success) {
    payment.status = 'failed';

    payment.gatewayResponse = verification.rawResponse;

    await payment.save();

    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 10. Verify transaction ID
   */
  if (verification.transactionId && verification.transactionId !== payment.transactionId) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 11. Verify amount
   */
  if (verification.amount !== undefined && verification.amount !== payment.amount) {
    throw new Error('PAYMENT_AMOUNT_MISMATCH');
  }

  /*
   * 12. Verify currency
   */
  if (
    verification.currency &&
    verification.currency.toUpperCase() !== payment.currency.toUpperCase()
  ) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 13. Complete payment atomically
   */
  return completePaymentTransaction(payment._id, verification, userId);
};

/*
 * ============================================================
 * PROCESS SUCCESS CALLBACK / IPN
 * ============================================================
 *
 * SSLCommerz sends:
 *
 * tran_id = our transaction ID
 * val_id  = SSLCommerz validation ID
 *
 * We must NEVER trust the callback blindly.
 *
 * The payment is verified again directly with SSLCommerz.
 */

export const processPaymentCallback = async (
  transactionId: string,
  gatewayTransactionId: string,
  gateway: PaymentGateway,
): Promise<PaymentVerifyResult> => {
  /*
   * 1. Find internal payment
   */
  const payment = await Payment.findOne({
    transactionId,
  });

  if (!payment) {
    throw new Error('PAYMENT_NOT_FOUND');
  }

  /*
   * 2. Idempotency
   *
   * If callback/IPN arrives multiple times after payment
   * is already completed, simply return the existing result.
   *
   * No stock deduction happens again.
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
   * 3. Payment must still be pending
   */
  if (payment.status !== 'pending') {
    throw new Error('PAYMENT_STATUS_INVALID');
  }

  /*
   * 4. Verify payment directly with gateway
   *
   * For SSLCommerz:
   * gatewayTransactionId = val_id
   */
  const verification = await gateway.verifyPayment(gatewayTransactionId);

  /*
   * 5. Gateway verification failed
   */
  if (!verification.success) {
    payment.status = 'failed';

    payment.gatewayResponse = verification.rawResponse;

    await payment.save();

    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 6. Verify transaction ID
   */
  if (verification.transactionId && verification.transactionId !== payment.transactionId) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 7. Verify amount
   */
  if (verification.amount !== undefined && verification.amount !== payment.amount) {
    throw new Error('PAYMENT_AMOUNT_MISMATCH');
  }

  /*
   * 8. Verify currency
   */
  if (
    verification.currency &&
    verification.currency.toUpperCase() !== payment.currency.toUpperCase()
  ) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  /*
   * 9. Complete payment atomically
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
 * - verifyPayment()
 * - processPaymentCallback()
 *
 * Everything happens inside one MongoDB transaction:
 *
 * Payment → paid
 * Order → confirmed
 * Stock → deducted
 * Cart → cleared
 *
 * If anything fails:
 *
 * Everything rolls back.
 */

const completePaymentTransaction = async (
  paymentId: Types.ObjectId,
  verification: PaymentVerifyResult,
  userId: string,
): Promise<PaymentVerifyResult> => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    /*
     * 1. Re-fetch payment inside transaction
     */
    const currentPayment = await Payment.findOne({
      _id: paymentId,
      user: userId,
    }).session(session);

    if (!currentPayment) {
      throw new Error('PAYMENT_NOT_FOUND');
    }

    /*
     * 2. Idempotency protection
     */
    if (currentPayment.status === 'paid') {
      await session.commitTransaction();

      return {
        success: true,

        transactionId: currentPayment.transactionId ?? undefined,

        gatewayTransactionId: currentPayment.gatewayTransactionId ?? undefined,

        amount: currentPayment.amount,

        currency: currentPayment.currency,

        rawResponse: currentPayment.gatewayResponse,
      };
    }

    /*
     * Payment must still be pending
     */
    if (currentPayment.status !== 'pending') {
      throw new Error('PAYMENT_STATUS_INVALID');
    }

    /*
     * 3. Re-fetch order inside transaction
     */
    const currentOrder = await Order.findOne({
      _id: currentPayment.order,
      user: currentPayment.user,
    }).session(session);

    if (!currentOrder) {
      throw new Error('ORDER_NOT_FOUND');
    }

    /*
     * 4. Order must still be pending
     */
    if (currentOrder.status !== 'pending') {
      throw new Error('ORDER_NOT_PAYABLE');
    }

    /*
     * 5. Verify amount again inside transaction
     */
    if (verification.amount !== undefined && verification.amount !== currentPayment.amount) {
      throw new Error('PAYMENT_AMOUNT_MISMATCH');
    }

    /*
     * 6. Deduct stock atomically
     */
    for (const item of currentOrder.items) {
      const stockUpdate = await ProductVariant.updateOne(
        {
          _id: item.variant,

          isActive: true,

          stockQuantity: {
            $gte: item.quantity,
          },
        },
        {
          $inc: {
            stockQuantity: -item.quantity,
          },
        },
        {
          session,
        },
      );

      /*
       * If stock could not be deducted,
       * the entire transaction will roll back.
       */
      if (stockUpdate.modifiedCount !== 1) {
        throw new Error('INSUFFICIENT_STOCK');
      }
    }

    /*
     * 7. Mark payment as paid
     */
    currentPayment.status = 'paid';

    currentPayment.gatewayTransactionId = verification.gatewayTransactionId ?? undefined;

    currentPayment.gatewayResponse = verification.rawResponse;

    currentPayment.paidAt = new Date();

    await currentPayment.save({
      session,
    });

    /*
     * 8. Confirm order
     */
    currentOrder.status = 'confirmed';

    currentOrder.trackingHistory.push({
      status: 'confirmed',

      note: 'Payment received successfully. Your order has been confirmed.',

      timestamp: new Date(),

      updatedBy: null,

      source: 'SYSTEM',
    });

    await currentOrder.save({
      session,
    });

    /*
     * 9. Clear cart
     */
    const cart = await Cart.findOne({
      user: currentPayment.user,
    }).session(session);

    if (cart) {
      cart.items.splice(0, cart.items.length);

      await cart.save({
        session,
      });
    }

    /*
     * 10. Commit transaction
     */
    await session.commitTransaction();

    /*
     * 11. Return verification result
     */
    return verification;
  } catch (error) {
    /*
     * Rollback:
     *
     * - stock
     * - payment
     * - order
     * - cart
     */
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * FAILED PAYMENT
 * ============================================================
 */

export const processFailedPayment = async (transactionId: string): Promise<void> => {
  const payment = await Payment.findOne({
    transactionId,
  });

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
   * Already failed.
   *
   * Duplicate callback is safe.
   */
  if (payment.status === 'failed') {
    return;
  }

  /*
   * Only pending payment can become failed.
   */
  if (payment.status !== 'pending') {
    throw new Error('PAYMENT_STATUS_INVALID');
  }

  payment.status = 'failed';

  await payment.save();
};

/*
 * ============================================================
 * CANCELLED PAYMENT
 * ============================================================
 */

export const processCancelledPayment = async (transactionId: string): Promise<void> => {
  const payment = await Payment.findOne({
    transactionId,
  });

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
   * Already cancelled.
   *
   * Duplicate callback is safe.
   */
  if (payment.status === 'cancelled') {
    return;
  }

  /*
   * Only pending payment can become cancelled.
   */
  if (payment.status !== 'pending') {
    throw new Error('PAYMENT_STATUS_INVALID');
  }

  payment.status = 'cancelled';

  await payment.save();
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

  if (!transactionId?.trim()) {
    throw new Error('INVALID_TRANSACTION_ID');
  }

  const payment = await Payment.findOne({
    transactionId: transactionId.trim(),
    user: userId,
  }).lean();

  if (!payment) {
    throw new Error('PAYMENT_NOT_FOUND');
  }

  return {
    status: payment.status,
    transactionId: payment.transactionId,
    gatewayTransactionId: payment.gatewayTransactionId,
    amount: payment.amount,
    currency: payment.currency,
    gateway: payment.gateway,
    orderId: payment.order.toString(),
    paidAt: payment.paidAt,
  };
};
