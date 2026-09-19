import { RequestHandler, Response } from 'express';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

import {
  getPaymentByTransactionId,
  initiatePayment,
  processCancelledPayment,
  processFailedPayment,
  processPaymentCallback,
} from '../services/payment.service';

import { SSLCommerzGateway } from '../services/payment/gateways/sslcommerz.gateway';

import { env } from '../config/env';

/*
 * ============================================================
 * PAYMENT GATEWAY
 * ============================================================
 *
 * Currently SSLCommerz is the implemented gateway.
 *
 * When bKash is implemented, gateway selection should move
 * behind the payment gateway factory/adapter layer rather than
 * adding gateway-specific logic to controllers.
 * ============================================================
 */

const sslCommerzGateway = new SSLCommerzGateway();

/*
 * ============================================================
 * CUSTOMER PAYMENT
 * ============================================================
 */

/*
 * Initiate Payment
 *
 * Customer-authenticated endpoint.
 *
 * Supported flows:
 *
 * 1. SSLCOMMERZ / BKASH
 *    - payable amount = full order total
 *
 * 2. COD with configured advance
 *    - payable amount = order.advanceAmount
 *
 * Normal COD does not create an online payment.
 *
 * The payment service remains responsible for:
 * - order ownership
 * - payment method validation
 * - payable amount calculation
 * - gateway validation
 * - duplicate payment protection
 */
export const initiatePaymentController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const { orderId } = req.body;

  const result = await initiatePayment(userId, orderId, sslCommerzGateway);

  res.status(200).json({
    success: true,
    message: 'Payment initiated successfully',
    data: result,
  });
};

/*
 * ============================================================
 * SSLCommerz SUCCESS CALLBACK
 * ============================================================
 *
 * SSLCommerz sends:
 *
 * tran_id = Niirola internal transaction ID
 * val_id  = SSLCommerz validation ID
 *
 * Backend verifies the payment through the gateway before
 * changing Payment or Order state.
 *
 * Only after successful verification:
 *
 * Payment -> paid
 * Order   -> confirmed
 * Stock   -> deducted
 * Cart    -> cleared
 *
 * Then customer is redirected to the frontend.
 */
export const successPaymentController: RequestHandler = async (req, res) => {
  console.log('SSLCommerz SUCCESS callback');
  console.log(req.body);

  const { tran_id, val_id } = req.body;

  if (!tran_id || !val_id) {
    res.status(400).json({
      success: false,
      message: 'INVALID_PAYMENT_CALLBACK',
    });

    return;
  }

  const result = await processPaymentCallback(tran_id, val_id, sslCommerzGateway);

  /*
   * Customer-facing redirect.
   *
   * Do not expose the raw SSLCommerz response through
   * the frontend URL.
   */

  const redirectUrl = new URL('/payment/success', env.customerAppUrl);

  if (result.transactionId) {
    redirectUrl.searchParams.set('transactionId', result.transactionId);
  }

  res.redirect(303, redirectUrl.toString());
};

/*
 * ============================================================
 * SSLCommerz FAIL CALLBACK
 * ============================================================
 */
export const failPaymentController: RequestHandler = async (req, res) => {
  console.log('SSLCommerz FAIL callback');
  console.log(req.body);

  const { tran_id } = req.body;

  if (!tran_id) {
    res.status(400).json({
      success: false,
      message: 'INVALID_PAYMENT_CALLBACK',
    });

    return;
  }

  await processFailedPayment(tran_id);

  const redirectUrl = new URL('/payment/fail', env.customerAppUrl);

  redirectUrl.searchParams.set('transactionId', tran_id);

  res.redirect(303, redirectUrl.toString());
};

/*
 * ============================================================
 * SSLCommerz CANCEL CALLBACK
 * ============================================================
 */
export const cancelPaymentController: RequestHandler = async (req, res) => {
  console.log('SSLCommerz CANCEL callback');
  console.log(req.body);

  const { tran_id } = req.body;

  if (!tran_id) {
    res.status(400).json({
      success: false,
      message: 'INVALID_PAYMENT_CALLBACK',
    });

    return;
  }

  await processCancelledPayment(tran_id);

  const redirectUrl = new URL('/payment/cancel', env.customerAppUrl);

  redirectUrl.searchParams.set('transactionId', tran_id);

  res.redirect(303, redirectUrl.toString());
};

/*
 * ============================================================
 * SSLCommerz IPN CALLBACK
 * ============================================================
 *
 * IPN is server-to-server.
 *
 * No frontend redirect.
 *
 * The same authoritative payment callback service is used
 * so that success and IPN follow the same verification and
 * order/payment completion rules.
 */
export const ipnPaymentController: RequestHandler = async (req, res) => {
  console.log('SSLCommerz IPN callback');
  console.log(req.body);

  const { tran_id, val_id } = req.body;

  if (!tran_id || !val_id) {
    res.status(400).json({
      success: false,
      message: 'INVALID_PAYMENT_CALLBACK',
    });

    return;
  }

  const result = await processPaymentCallback(tran_id, val_id, sslCommerzGateway);

  res.status(200).json({
    success: true,
    message: 'Payment IPN processed successfully',
    data: result,
  });
};

/*
 * ============================================================
 * GET PAYMENT
 * ============================================================
 *
 * Customer can only access their own payment.
 *
 * Ownership validation remains inside
 * payment.service.ts.
 */
export const getPaymentByTransactionIdController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const userId = req.user!.userId;

  const { transactionId } = req.params;

  if (typeof transactionId !== 'string') {
    res.status(400).json({
      success: false,
      message: 'INVALID_TRANSACTION_ID',
    });

    return;
  }

  const result = await getPaymentByTransactionId(userId, transactionId);

  res.status(200).json({
    success: true,
    message: 'Payment details fetched successfully',
    data: result,
  });
};
