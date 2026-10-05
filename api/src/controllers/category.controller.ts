import { Request, Response } from 'express';

import {
  activateCategory,
  createCategory,
  deactivateCategory,
  getAdminCategories,
  getAdminCategoryById,
  getCategories,
  getCategoryById,
  getCategoryBySlug,
  reorderCategories,
  updateCategory,
} from '../services/category.service';

type CategoryIdParams = {
  id: string;
};

type CategorySlugParams = {
  slug: string;
};

/*
 * ============================================================
 * CREATE CATEGORY
 * ============================================================
 */

export const createCategoryController = async (
  req: Request,
  res: Response,
) => {
  const category = await createCategory(req.body);

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category,
  });
};

/*
 * ============================================================
 * REORDER CATEGORIES
 * ============================================================
 *
 * Admin only.
 *
 * Body:
 * {
 *   orderedIds: [
 *     "category-id-1",
 *     "category-id-2",
 *     "category-id-3"
 *   ]
 * }
 * ============================================================
 */

export const reorderCategoriesController = async (
  req: Request,
  res: Response,
) => {
  const categories = await reorderCategories(req.body);

  res.status(200).json({
    success: true,
    message: 'Categories reordered successfully',
    data: categories,
  });
};

/*
 * ============================================================
 * GET PUBLIC CATEGORIES
 * ============================================================
 */

export const getCategoriesController = async (
  _req: Request,
  res: Response,
) => {
  const categories = await getCategories();

  res.status(200).json({
    success: true,
    data: categories,
  });
};

/*
 * ============================================================
 * GET PUBLIC CATEGORY BY ID
 * ============================================================
 */

export const getCategoryByIdController = async (
  req: Request<CategoryIdParams>,
  res: Response,
) => {
  const category = await getCategoryById(req.params.id);

  res.status(200).json({
    success: true,
    data: category,
  });
};

/*
 * ============================================================
 * GET CATEGORY BY SLUG
 * ============================================================
 */

export const getCategoryBySlugController = async (
  req: Request<CategorySlugParams>,
  res: Response,
) => {
  const category = await getCategoryBySlug(req.params.slug);

  res.status(200).json({
    success: true,
    data: category,
  });
};

/*
 * ============================================================
 * GET ADMIN CATEGORIES
 * ============================================================
 *
 * Supports:
 * - page
 * - limit
 * - search
 * - status
 *
 * Response also includes:
 * - totalProducts
 * - activeProducts
 * - pagination
 * ============================================================
 */

export const getAdminCategoriesController = async (
  req: Request,
  res: Response,
) => {
  const result = await getAdminCategories({
    page: req.query.page
      ? Number(req.query.page)
      : undefined,

    limit: req.query.limit
      ? Number(req.query.limit)
      : undefined,

    search:
      typeof req.query.search === 'string'
        ? req.query.search
        : undefined,

    status:
      req.query.status === 'active' ||
      req.query.status === 'inactive'
        ? req.query.status
        : 'all',
  });

  res.status(200).json({
    success: true,
    data: result.categories,
    pagination: result.pagination,
  });
};

/*
 * ============================================================
 * GET ADMIN CATEGORY BY ID
 * ============================================================
 */

export const getAdminCategoryByIdController = async (
  req: Request<CategoryIdParams>,
  res: Response,
) => {
  const category = await getAdminCategoryById(
    req.params.id,
  );

  res.status(200).json({
    success: true,
    data: category,
  });
};

/*
 * ============================================================
 * UPDATE CATEGORY
 * ============================================================
 */

export const updateCategoryController = async (
  req: Request<CategoryIdParams>,
  res: Response,
) => {
  const category = await updateCategory(
    req.params.id,
    req.body,
  );

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    data: category,
  });
};

/*
 * ============================================================
 * ACTIVATE CATEGORY
 * ============================================================
 */

export const activateCategoryController = async (
  req: Request<CategoryIdParams>,
  res: Response,
) => {
  const category = await activateCategory(
    req.params.id,
  );

  res.status(200).json({
    success: true,
    message: 'Category activated successfully',
    data: category,
  });
};

/*
 * ============================================================
 * DEACTIVATE CATEGORY
 * ============================================================
 */

export const deactivateCategoryController = async (
  req: Request<CategoryIdParams>,
  res: Response,
) => {
  const category = await deactivateCategory(
    req.params.id,
  );

  res.status(200).json({
    success: true,
    message: 'Category deactivated successfully',
    data: category,
  });
};

/*
 * ============================================================
 * BACKWARD COMPATIBILITY
 * ============================================================
 */

export const deleteCategoryController =
  deactivateCategoryController;