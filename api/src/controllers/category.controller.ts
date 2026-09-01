import { Request, Response } from 'express';
import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryBySlug,
} from '../services/category.service';

type CategoryIdParams = {
  id: string;
};

export const createCategoryController = async (req: Request, res: Response) => {
  const category = await createCategory(req.body);

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category,
  });
};

export const getCategoriesController = async (_req: Request, res: Response) => {
  const categories = await getCategories();

  res.status(200).json({
    success: true,
    data: categories,
  });
};

export const getCategoryByIdController = async (req: Request<CategoryIdParams>, res: Response) => {
  const category = await getCategoryById(req.params.id);

  res.status(200).json({
    success: true,
    data: category,
  });
};

export const updateCategoryController = async (req: Request<CategoryIdParams>, res: Response) => {
  const category = await updateCategory(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    data: category,
  });
};

export const deleteCategoryController = async (req: Request<CategoryIdParams>, res: Response) => {
  const category = await deleteCategory(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Category deactivated successfully',
    data: category,
  });
};
type CategorySlugParams = {
  slug: string;
};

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
