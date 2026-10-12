import { Router } from 'express';

import {
  assignShipmentManuallyController,
  assignShipmentToOrderController,
  getShippingAssignmentSettingsController,
  updateShippingAssignmentSettingsController,
  recoverFailedShipmentController,
  resolveUndeliveredOrderController,
  retryFailedShipmentController,
} from '../controllers/shipping-assignment.controller';
import {
  recoverFailedShipmentValidator,
  resolveUndeliveredOrderValidator,
  retryFailedShipmentValidator,
} from '../validators/shipping-assignment.validators';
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

router.post('/:orderId/retry', validate(retryFailedShipmentValidator), retryFailedShipmentController);

router.post(
  '/:orderId/recover',
  validate(recoverFailedShipmentValidator),
  recoverFailedShipmentController,
);

router.post(
  '/:orderId/resolve-undelivered',
  validate(resolveUndeliveredOrderValidator),
  resolveUndeliveredOrderController,
);

export default router;
