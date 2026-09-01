import { Router } from 'express';
import {
  createCategoryController,
  getCategoriesController,
  getCategoryByIdController,
  updateCategoryController,
  deleteCategoryController,
  getCategoryBySlugController,
} from '../controllers/category.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createCategoryValidator,
  updateCategoryValidator,
} from '../validators/category.validators';

const router = Router();

// Public routes
router.get('/', getCategoriesController);
router.get('/slug/:slug', getCategoryBySlugController);
router.get('/:id', getCategoryByIdController);

// Admin routes
router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  validate(createCategoryValidator),
  createCategoryController,
);

router.patch(
  '/:id',
  authMiddleware,
  adminMiddleware,
  validate(updateCategoryValidator),
  updateCategoryController,
);

router.delete('/:id', authMiddleware, adminMiddleware, deleteCategoryController);

export default router;
