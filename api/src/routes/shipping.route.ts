import { Router } from 'express';

import {
  createShippingZoneController,
  getShippingZonesController,
  getShippingZoneByIdController,
  updateShippingZoneController,
  deleteShippingZoneController,
  addShippingAreaController,
  removeShippingAreaController,
} from '../controllers/shipping.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  createShippingZoneValidator,
  updateShippingZoneValidator,
} from '../validators/shipping.validators';

const router = Router();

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

// Add shipping area
router.post('/:id/areas', adminAuthMiddleware, addShippingAreaController);

// Delete shipping zone
router.delete('/:id', adminAuthMiddleware, deleteShippingZoneController);

// Remove shipping area
router.delete('/:id/areas/:area', adminAuthMiddleware, removeShippingAreaController);

export default router;
