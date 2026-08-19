import { Router } from 'express';
import {
  createProductController,
  getProductsController,
  getProductByIdController,
  updateProductController,
  deleteProductController,
} from '../controllers/product.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createProductValidator, updateProductValidator } from '../validators/product.validators';

const router = Router();

// Public routes
router.get('/', getProductsController);
router.get('/:id', getProductByIdController);

// Admin routes
router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  validate(createProductValidator),
  createProductController,
);

router.patch(
  '/:id',
  authMiddleware,
  adminMiddleware,
  validate(updateProductValidator),
  updateProductController,
);

router.delete('/:id', authMiddleware, adminMiddleware, deleteProductController);

export default router;
