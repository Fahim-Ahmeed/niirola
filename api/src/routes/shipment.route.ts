import { Router } from 'express';

import {
  createShipmentController,
  deleteShipmentController,
  getAllShipmentsController,
  getShipmentByIdController,
  getShipmentByOrderIdController,
  updateShipmentController,
  updateShipmentStatusController,
  updateShipmentTrackingNumberController,
} from '../controllers/shipment.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { asyncHandler } from '../middlewares/async-handler';

const router = Router();

/**
 * All Shipment routes are admin protected.
 */
router.use(adminAuthMiddleware);

/**
 * =========================================================
 * Collection
 * =========================================================
 */

/**
 * Create Shipment
 *
 * POST /api/v1/shipments
 */
router.post('/', asyncHandler(createShipmentController));

/**
 * Get all Shipments
 *
 * Optional query:
 * ?status=created
 * ?courierProviderId=<id>
 */
router.get('/', asyncHandler(getAllShipmentsController));

/**
 * =========================================================
 * Order-based routes
 * =========================================================
 */

/**
 * Get Shipment by Order ID
 *
 * IMPORTANT:
 * Must be declared before /:id.
 */
router.get('/order/:orderId', asyncHandler(getShipmentByOrderIdController));

/**
 * =========================================================
 * Resource-specific routes
 * =========================================================
 */

/**
 * Update Shipment Status
 *
 * Must be declared before /:id.
 */
router.patch('/:id/status', asyncHandler(updateShipmentStatusController));

/**
 * Update Shipment Tracking Number
 *
 * Must be declared before /:id.
 */
router.patch('/:id/tracking-number', asyncHandler(updateShipmentTrackingNumberController));

/**
 * Get Shipment by ID
 */
router.get('/:id', asyncHandler(getShipmentByIdController));

/**
 * Update Shipment
 */
router.patch('/:id', asyncHandler(updateShipmentController));

/**
 * Delete Shipment
 */
router.delete('/:id', asyncHandler(deleteShipmentController));

export default router;
