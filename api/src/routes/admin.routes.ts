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
  getAdminInventoryController,
  getAdminInventoryVariantController,
  getAdminInventoryHistoryController,
  restockAdminInventoryController,
  adjustAdminInventoryController,
} from '../controllers/inventory.controller';

import {
  getAdminPaymentsController,
  getAdminPaymentController,
} from '../controllers/admin-payment.controller';

import {
  getAllOrdersController,
  getAdminOrderController,
  confirmOrderController,
  cancelAdminOrderController,
  addAdminOrderNoteController,
  updateOrderStatusController,
} from '../controllers/order.controller';

import {
  inventoryVariantIdSchema,
  restockInventorySchema,
  adjustInventorySchema,
} from '../validators/inventory.validators';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { asyncHandler } from '../middlewares/async-handler';
import { validate } from '../middlewares/validate.middleware';

import { getAdminDashboardController } from '../controllers/dashboard.controller';

import {
  updateOrderStatusValidator,
  cancelOrderValidator,
  adminOrderNoteValidator,
} from '../validators/order.validators';

import {
  setAdminPasswordSchema,
  updateUserRoleSchema,
} from '../validators/auth.validators';

import {
  assignShipmentManuallyController,
  assignShipmentToOrderController,
  getShippingAssignmentSettingsController,
  updateShippingAssignmentSettingsController,
} from '../controllers/shipping-assignment.controller';

import { updateShippingAssignmentValidator } from '../validators/shipping-assignment.validators';

const router = Router();

/*
 * ============================================================
 * ADMIN USER MANAGEMENT
 * ============================================================
 */

// Get all admins
router.get(
  '/users',
  adminAuthMiddleware,
  getAdminUsersController,
);

// Get single admin
router.get(
  '/users/:id',
  adminAuthMiddleware,
  getAdminByIdController,
);

// Activate admin
router.patch(
  '/users/:id/activate',
  adminAuthMiddleware,
  activateAdminController,
);

// Deactivate admin
router.patch(
  '/users/:id/deactivate',
  adminAuthMiddleware,
  deactivateAdminController,
);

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

router.get(
  '/dashboard',
  adminAuthMiddleware,
  getAdminDashboardController,
);

/*
 * ============================================================
 * ADMIN ORDER MANAGEMENT
 * ============================================================
 */

// Get all orders
router.get(
  '/orders',
  adminAuthMiddleware,
  getAllOrdersController,
);

// Get single order
router.get(
  '/orders/:orderId',
  adminAuthMiddleware,
  getAdminOrderController,
);

// Confirm pending order
router.post(
  '/orders/:orderId/confirm',
  adminAuthMiddleware,
  confirmOrderController,
);

// Cancel order
router.post(
  '/orders/:orderId/cancel',
  adminAuthMiddleware,
  validate(cancelOrderValidator),
  cancelAdminOrderController,
);

// Add internal admin note
router.post(
  '/orders/:orderId/notes',
  adminAuthMiddleware,
  validate(adminOrderNoteValidator),
  addAdminOrderNoteController,
);

// Update order status
router.patch(
  '/orders/:orderId/status',
  adminAuthMiddleware,
  validate(updateOrderStatusValidator),
  updateOrderStatusController,
);

/*
 * ============================================================
 * ADMIN PAYMENT MANAGEMENT
 * ============================================================
 */

// Get payment list
router.get(
  '/payments',
  adminAuthMiddleware,
  asyncHandler(getAdminPaymentsController),
);

// Get single payment
router.get(
  '/payments/:paymentId',
  adminAuthMiddleware,
  asyncHandler(getAdminPaymentController),
);

/*
 * ============================================================
 * ADMIN INVENTORY MANAGEMENT
 * ============================================================
 */

// Get inventory list
router.get(
  '/inventory',
  adminAuthMiddleware,
  getAdminInventoryController,
);

// Get single variant inventory
router.get(
  '/inventory/:variantId',
  adminAuthMiddleware,
  validate(inventoryVariantIdSchema, 'params'),
  getAdminInventoryVariantController,
);

// Get inventory transaction history
router.get(
  '/inventory/:variantId/history',
  adminAuthMiddleware,
  validate(inventoryVariantIdSchema, 'params'),
  getAdminInventoryHistoryController,
);

// Restock inventory
router.post(
  '/inventory/:variantId/restock',
  adminAuthMiddleware,
  validate(inventoryVariantIdSchema, 'params'),
  validate(restockInventorySchema),
  restockAdminInventoryController,
);

// Adjust inventory
router.post(
  '/inventory/:variantId/adjust',
  adminAuthMiddleware,
  validate(inventoryVariantIdSchema, 'params'),
  validate(adjustInventorySchema),
  adjustAdminInventoryController,
);

/*
 * ============================================================
 * ADMIN SHIPPING ASSIGNMENT
 * ============================================================
 */

// Get shipping assignment settings
router.get(
  '/shipping/assignment',
  adminAuthMiddleware,
  getShippingAssignmentSettingsController,
);

// Update shipping assignment mode
router.patch(
  '/shipping/assignment',
  adminAuthMiddleware,
  validate(updateShippingAssignmentValidator),
  updateShippingAssignmentSettingsController,
);

// Automatically assign shipment according to global settings
router.post(
  '/shipping/assignment/:orderId',
  adminAuthMiddleware,
  assignShipmentToOrderController,
);

// Manually assign a selected courier and shipping rate
router.post(
  '/shipping/assignment/:orderId/manual',
  adminAuthMiddleware,
  assignShipmentManuallyController,
);

export default router;