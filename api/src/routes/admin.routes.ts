import { Router } from 'express';

import {
  updateAdminUserRole,
  setAdminPasswordController,
  getAdminUsersController,
  getAdminByIdController,
  activateAdminController,
  deactivateAdminController,
} from '../controllers/admin.controller';

import {
  getAllOrdersController,
  getAdminOrderController,
  updateOrderStatusController,
} from '../controllers/order.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

import { validate } from '../middlewares/validate.middleware';

import { getAdminDashboardController } from '../controllers/dashboard.controller';

import { updateOrderStatusValidator } from '../validators/order.validators';

import { setAdminPasswordSchema, updateUserRoleSchema } from '../validators/auth.validators';

const router = Router();

/*
 * ============================================================
 * ADMIN USER MANAGEMENT
 * ============================================================
 */

// Get all admins
router.get('/users', adminAuthMiddleware, getAdminUsersController);

// Get single admin
router.get('/users/:id', adminAuthMiddleware, getAdminByIdController);

// Activate admin
router.patch('/users/:id/activate', adminAuthMiddleware, activateAdminController);

// Deactivate admin
router.patch('/users/:id/deactivate', adminAuthMiddleware, deactivateAdminController);

// Update user role
router.patch(
  '/users/:userId/role',
  adminAuthMiddleware,
  validate(updateUserRoleSchema),
  updateAdminUserRole,
);

// Set initial admin password
router.post(
  '/users/:userId/set-password',
  adminAuthMiddleware,
  validate(setAdminPasswordSchema),
  setAdminPasswordController,
);

/*
 * ============================================================
 * ADMIN DASHBOARD
 * ============================================================
 */

router.get('/dashboard', adminAuthMiddleware, getAdminDashboardController);

/*
 * ============================================================
 * ADMIN ORDER MANAGEMENT
 * ============================================================
 */

// Get all orders
router.get('/orders', adminAuthMiddleware, getAllOrdersController);

// Get single order
router.get('/orders/:orderId', adminAuthMiddleware, getAdminOrderController);

// Update order status
router.patch(
  '/orders/:orderId/status',
  adminAuthMiddleware,
  validate(updateOrderStatusValidator),
  updateOrderStatusController,
);

export default router;
