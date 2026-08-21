import { RequestHandler, Response } from 'express';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import {
  initiatePayment,
  processPaymentCallback,
  processFailedPayment,
  processCancelledPayment,
  verifyPayment,
} from '../services/payment.service';

import { SSLCommerzGateway } from '../services/payment/gateways/sslcommerz.gateway';

const sslCommerzGateway = new SSLCommerzGateway();

/*
 * Initiate Payment
 *
 * Customer-authenticated endpoint.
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
 * Verify Payment
 *
 * Customer-authenticated verification endpoint.
 */
export const verifyPaymentController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const { paymentId } = req.body;

  const result = await verifyPayment(userId, paymentId, sslCommerzGateway);

  res.status(200).json({
    success: true,
    message: 'Payment verified successfully',
    data: result,
  });
};

/*
 * SSLCommerz SUCCESS callback
 *
 * SSLCommerz sends:
 * - tran_id
 * - val_id
 * - amount
 * - currency
 * - status
 * etc.
 *
 * No authentication required.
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

  res.status(200).json({
    success: true,
    message: 'Payment processed successfully',
    data: result,
  });
};

/*
 * SSLCommerz FAIL callback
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

  res.status(200).json({
    success: true,
    message: 'Payment marked as failed',
  });
};

/*
 * SSLCommerz CANCEL callback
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

  res.status(200).json({
    success: true,
    message: 'Payment cancelled successfully',
  });
};

/*
 * SSLCommerz IPN callback
 *
 * IPN is processed through the same
 * payment callback service.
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
