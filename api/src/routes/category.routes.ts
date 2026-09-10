import { Router } from 'express';

import {
  createCategoryController,
  getCategoriesController,
  getCategoryByIdController,
  updateCategoryController,
  deleteCategoryController,
  getCategoryBySlugController,
} from '../controllers/category.controller';

import { adminAuthMiddleware } from '../middlewares/admin-auth.middleware';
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

router.post('/', adminAuthMiddleware, validate(createCategoryValidator), createCategoryController);

router.patch(
  '/:id',
  adminAuthMiddleware,
  validate(updateCategoryValidator),
  updateCategoryController,
);

router.delete('/:id', adminAuthMiddleware, deleteCategoryController);

export default router;
