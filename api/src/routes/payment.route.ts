import { Router } from 'express';

import {
  initiatePaymentController,
  successPaymentController,
  failPaymentController,
  cancelPaymentController,
  ipnPaymentController,
  verifyPaymentController,
  getPaymentByTransactionIdController,
} from '../controllers/payment.controller';

import { authMiddleware } from '../middlewares/auth.middleware';

import { asyncHandler } from '../middlewares/async-handler';

const router = Router();

/*
 * Customer payment initiation
 */
router.post('/initiate', authMiddleware, asyncHandler(initiatePaymentController));
router.post('/verify', authMiddleware, asyncHandler(verifyPaymentController));

router.post('/success', asyncHandler(successPaymentController));
router.get('/success', asyncHandler(successPaymentController));

router.post('/fail', asyncHandler(failPaymentController));
router.get('/fail', asyncHandler(failPaymentController));

router.post('/cancel', asyncHandler(cancelPaymentController));
router.get('/cancel', asyncHandler(cancelPaymentController));

router.post('/ipn', asyncHandler(ipnPaymentController));
router.get('/ipn', asyncHandler(ipnPaymentController));
router.get(
  '/transaction/:transactionId',
  authMiddleware,
  asyncHandler(getPaymentByTransactionIdController),
);

export default router;
