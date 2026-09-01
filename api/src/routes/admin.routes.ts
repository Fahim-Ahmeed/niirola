import { Router } from 'express';

import { updateAdminUserRole } from '../controllers/admin.controller';

import {
  getAllOrdersController,
  getAdminOrderController,
  updateOrderStatusController,
} from '../controllers/order.controller';

import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/validate.middleware';
import { getAdminDashboardController } from '../controllers/dashboard.controller';
import { updateOrderStatusValidator } from '../validators/order.validators';

const router = Router();

/*
 * ============================================================
 * ADMIN USER MANAGEMENT
 * ============================================================
 */

router.patch('/users/:userId/role', authMiddleware, adminMiddleware, updateAdminUserRole);

/* * ============================================================ * ADMIN DASHBOARD * ============================================================ */ router.get(
  '/dashboard',
  authMiddleware,
  adminMiddleware,
  getAdminDashboardController,
);
/*
 * ============================================================
 * ADMIN ORDER MANAGEMENT
 * ============================================================
 */

// Get all orders
router.get('/orders', authMiddleware, adminMiddleware, getAllOrdersController);

// Get single order
router.get('/orders/:orderId', authMiddleware, adminMiddleware, getAdminOrderController);

// Update order status
router.patch(
  '/orders/:orderId/status',
  authMiddleware,
  adminMiddleware,
  validate(updateOrderStatusValidator),
  updateOrderStatusController,
);

export default router;
