import { Router } from 'express';

import {
  createShippingZoneController,
  getShippingZonesController,
  getShippingZoneByIdController,
  updateShippingZoneController,
  deleteShippingZoneController,
} from '../controllers/shipping.controller';

import {
  getShippingAssignmentSettingsController,
  updateShippingAssignmentSettingsController,
} from '../controllers/shipping-assignment.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';

import { validate } from '../middlewares/validate.middleware';

import {
  createShippingZoneValidator,
  updateShippingZoneValidator,
} from '../validators/shipping.validators';

import { updateShippingAssignmentValidator } from '../validators/shipping-assignment.validators';

const router = Router();

/*
 * ============================================================
 * GLOBAL SHIPPING ASSIGNMENT
 * ============================================================
 */

router.get('/shipping-assignment', adminAuthMiddleware, getShippingAssignmentSettingsController);

router.patch(
  '/shipping-assignment',
  adminAuthMiddleware,
  validate(updateShippingAssignmentValidator),
  updateShippingAssignmentSettingsController,
);

/*
 * ============================================================
 * SHIPPING ZONES
 * ============================================================
 */

// Get all shipping zones
router.get('/', adminAuthMiddleware, getShippingZonesController);

// Get single shipping zone
router.get('/:id', adminAuthMiddleware, getShippingZoneByIdController);

// Create shipping zone
router.post(
  '/',
  adminAuthMiddleware,
  validate(createShippingZoneValidator),
  createShippingZoneController,
);

// Update shipping zone
router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(updateShippingZoneValidator),
  updateShippingZoneController,
);

// Delete shipping zone
router.delete('/:id', adminAuthMiddleware, deleteShippingZoneController);

export default router;
