import { Router } from 'express';

import {
  assignShipmentManuallyController,
  assignShipmentToOrderController,
  getShippingAssignmentSettingsController,
  updateShippingAssignmentSettingsController,
} from '../controllers/shipping-assignment.controller';

import { authMiddleware } from '../middlewares/auth.middleware';
import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
import { validate } from '../middlewares/validate.middleware';

import { updateShippingAssignmentValidator } from '../validators/shipping-assignment.validators';

const router = Router();

router.use(authMiddleware, adminAuthMiddleware);

router.get('/', getShippingAssignmentSettingsController);

router.patch(
  '/',
  validate(updateShippingAssignmentValidator),
  updateShippingAssignmentSettingsController,
);

router.post('/:orderId', assignShipmentToOrderController);

router.post('/:orderId/manual', assignShipmentManuallyController);

export default router;
