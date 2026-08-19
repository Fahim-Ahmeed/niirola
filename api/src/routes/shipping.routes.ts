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

import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  createShippingZoneValidator,
  updateShippingZoneValidator,
} from '../validators/shipping.validators';

const router = Router();

// Get all shipping zones
router.get('/', authMiddleware, adminMiddleware, getShippingZonesController);

// Get single shipping zone
router.get('/:id', authMiddleware, adminMiddleware, getShippingZoneByIdController);

// Create shipping zone
router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  validate(createShippingZoneValidator),
  createShippingZoneController,
);

// Update shipping zone
router.patch(
  '/:id',
  authMiddleware,
  adminMiddleware,
  validate(updateShippingZoneValidator),
  updateShippingZoneController,
);

//add shipping area
router.post('/:id/areas', authMiddleware, adminMiddleware, addShippingAreaController);

// Delete shipping zone
router.delete('/:id', authMiddleware, adminMiddleware, deleteShippingZoneController);
//remove shipping area
router.delete('/:id/areas/:area', authMiddleware, adminMiddleware, removeShippingAreaController);

export default router;
