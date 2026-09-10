import { Router } from 'express';

import {
  createAddressController,
  getAddressesController,
  getAddressByIdController,
  updateAddressController,
  deleteAddressController,
  setDefaultAddressController,
} from '../controllers/address.controller';

import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  addressIdParamValidator,
  createAddressValidator,
  updateAddressValidator,
} from '../validators/address.validators';

const router = Router();

// Get current user's addresses
router.get('/', authMiddleware, getAddressesController);

// Get single address
router.get(
  '/:id',
  authMiddleware,
  validate(addressIdParamValidator, 'params'),
  getAddressByIdController,
);

// Create address
router.post('/', authMiddleware, validate(createAddressValidator), createAddressController);

// Update address
router.patch(
  '/:id',
  authMiddleware,
  validate(addressIdParamValidator, 'params'),
  validate(updateAddressValidator),
  updateAddressController,
);

// Delete address
router.delete(
  '/:id',
  authMiddleware,
  validate(addressIdParamValidator, 'params'),
  deleteAddressController,
);

// Set default address
router.patch(
  '/:id/default',
  authMiddleware,
  validate(addressIdParamValidator, 'params'),
  setDefaultAddressController,
);

export default router;
