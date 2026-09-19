import { Router } from 'express';

import {
  cancelPaymentController,
  failPaymentController,
  getPaymentByTransactionIdController,
  initiatePaymentController,
  ipnPaymentController,
  successPaymentController,
} from '../controllers/payment.controller';

import { asyncHandler } from '../middlewares/async-handler';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

/*
 * ============================================================
 * CUSTOMER PAYMENT
 * ============================================================
 *
 * Customer-authenticated payment operations.
 *
 * /initiate
 * - Full online payment for SSLCOMMERZ / BKASH
 * - COD advance payment when configured
 *
 * Payment verification is handled by the gateway callback/IPN
 * flow. There is no customer-side /verify endpoint.
 * ============================================================
 */

router.post('/initiate', authMiddleware, asyncHandler(initiatePaymentController));

/*
 * ============================================================
 * SSLCommerz CALLBACKS
 * ============================================================
 *
 * These endpoints are intentionally public because SSLCommerz
 * calls them without the customer's authentication cookie/JWT.
 *
 * The payment service performs gateway verification before
 * changing Payment or Order state.
 *
 * POST is used because the controllers read callback data from
 * req.body.
 * ============================================================
 */

/*
 * SUCCESS
 */
router.post('/success', asyncHandler(successPaymentController));

/*
 * FAIL
 */
router.post('/fail', asyncHandler(failPaymentController));

/*
 * CANCEL
 */
router.post('/cancel', asyncHandler(cancelPaymentController));

/*
 * ============================================================
 * SSLCommerz IPN
 * ============================================================
 *
 * Server-to-server payment notification.
 *
 * No customer authentication.
 * No frontend redirect.
 *
 * This is also processed through the same authoritative
 * payment verification flow and must remain idempotent.
 * ============================================================
 */

router.post('/ipn', asyncHandler(ipnPaymentController));

/*
 * ============================================================
 * PAYMENT LOOKUP
 * ============================================================
 *
 * Customer can only access their own payment.
 *
 * Ownership validation remains inside payment.service.ts.
 * ============================================================
 */

router.get(
  '/transaction/:transactionId',
  authMiddleware,
  asyncHandler(getPaymentByTransactionIdController),
);

export default router;
