import { Router } from 'express';
import {
  createBrandController,
  getBrandsController,
  getBrandByIdController,
  updateBrandController,
  deleteBrandController,
} from '../controllers/brand.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createBrandValidator, updateBrandValidator } from '../validators/brand.validators';

const router = Router();

// Public routes
router.get('/', getBrandsController);
router.get('/:id', getBrandByIdController);

// Admin routes
router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  validate(createBrandValidator),
  createBrandController,
);

router.patch(
  '/:id',
  authMiddleware,
  adminMiddleware,
  validate(updateBrandValidator),
  updateBrandController,
);

router.delete('/:id', authMiddleware, adminMiddleware, deleteBrandController);

export default router;
