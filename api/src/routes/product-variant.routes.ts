import { Router } from 'express';
import {
  createProductVariantController,
  getProductVariantsController,
  getProductVariantByIdController,
  updateProductVariantController,
  deleteProductVariantController,
} from '../controllers/product-variant.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createProductVariantValidator,
  updateProductVariantValidator,
} from '../validators/product-variant.validators';

const router = Router();

// Public routes
router.get('/', getProductVariantsController);
router.get('/:id', getProductVariantByIdController);

// Admin routes
router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  validate(createProductVariantValidator),
  createProductVariantController,
);

router.patch(
  '/:id',
  authMiddleware,
  adminMiddleware,
  validate(updateProductVariantValidator),
  updateProductVariantController,
);

router.delete('/:id', authMiddleware, adminMiddleware, deleteProductVariantController);

export default router;
