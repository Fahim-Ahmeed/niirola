import { Request, Response } from 'express';

import {
  createBrand,
  getBrands,
  getBrandById,
  getBrandBySlug,
  getAdminBrands,
  getAdminBrandById,
  updateBrand,
  deactivateBrand,
  activateBrand,
  reorderBrands,
} from '../services/brand.service';

type BrandIdParams = {
  id: string;
};

type BrandSlugParams = {
  slug: string;
};

type AdminBrandQuery = {
  page?: string;
  limit?: string;
  search?: string;
  status?: 'all' | 'active' | 'inactive';
};

/**
 * Create brand
 * Admin only
 */
export const createBrandController = async (req: Request, res: Response) => {
  const brand = await createBrand(req.body);

  res.status(201).json({
    success: true,
    message: 'Brand created successfully',
    data: brand,
  });
};

/**
 * Get active brands
 * Public
 */
export const getBrandsController = async (_req: Request, res: Response) => {
  const brands = await getBrands();

  res.status(200).json({
    success: true,
    data: brands,
  });
};

/**
 * Get active brand by ID
 * Public
 */
export const getBrandByIdController = async (
  req: Request<BrandIdParams>,
  res: Response,
) => {
  const brand = await getBrandById(req.params.id);

  res.status(200).json({
    success: true,
    data: brand,
  });
};

/**
 * Get active brand by slug
 * Public
 *
 * Example:
 * GET /brands/slug/maybelline
 */
export const getBrandBySlugController = async (
  req: Request<BrandSlugParams>,
  res: Response,
) => {
  const brand = await getBrandBySlug(req.params.slug);

  res.status(200).json({
    success: true,
    data: brand,
  });
};

/**
 * Get brands for admin
 * Admin only
 *
 * Supports:
 * ?page=1
 * ?limit=10
 * ?search=maybelline
 * ?status=active
 * ?status=inactive
 * ?status=all
 */
export const getAdminBrandsController = async (
  req: Request<unknown, unknown, unknown, AdminBrandQuery>,
  res: Response,
) => {
  const result = await getAdminBrands({
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    search: req.query.search,
    status: req.query.status,
  });

  res.status(200).json({
    success: true,
    data: result.brands,
    pagination: result.pagination,
  });
};

/**
 * Get single brand for admin
 * Admin only
 *
 * Includes:
 * - active/inactive status
 * - total products
 * - active products
 */
export const getAdminBrandByIdController = async (
  req: Request<BrandIdParams>,
  res: Response,
) => {
  const brand = await getAdminBrandById(req.params.id);

  res.status(200).json({
    success: true,
    data: brand,
  });
};

/**
 * Update brand
 * Admin only
 */
export const updateBrandController = async (
  req: Request<BrandIdParams>,
  res: Response,
) => {
  const brand = await updateBrand(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Brand updated successfully',
    data: brand,
  });
};

/**
 * Deactivate brand
 * Admin only
 *
 * A brand cannot be deactivated if it has
 * active products.
 */
export const deactivateBrandController = async (
  req: Request<BrandIdParams>,
  res: Response,
) => {
  const brand = await deactivateBrand(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Brand deactivated successfully',
    data: brand,
  });
};

/**
 * Activate brand
 * Admin only
 */
export const activateBrandController = async (
  req: Request<BrandIdParams>,
  res: Response,
) => {
  const brand = await activateBrand(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Brand activated successfully',
    data: brand,
  });
};

/**
 * Reorder active brands
 * Admin only
 *
 * Updates the sort order of all active brands.
 */
export const reorderBrandsController = async (
  req: Request,
  res: Response,
) => {
  const brands = await reorderBrands(req.body);

  res.status(200).json({
    success: true,
    message: 'Brands reordered successfully',
    data: brands,
  });
};