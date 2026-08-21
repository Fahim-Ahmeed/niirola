import { Router } from 'express';

import {
  getMyOrdersController,
  getMyOrderController,
  cancelMyOrderController,
} from '../controllers/order.controller';

import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

/*
 * ============================================================
 * CUSTOMER ORDER ROUTES
 * ============================================================
 */

// Get current user's orders
router.get('/', authMiddleware, getMyOrdersController);

// Get single order
router.get('/:orderId', authMiddleware, getMyOrderController);

// Cancel current user's order
router.patch('/:orderId/cancel', authMiddleware, cancelMyOrderController);

export default router;
