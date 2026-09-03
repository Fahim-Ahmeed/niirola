import { Request, Response } from 'express';

import {
  createProduct,
  getProducts,
  getProductById,
  getProductBySlug,
  updateProduct,
  deleteProduct,
  getAdminProducts,
  reactivateProduct,
} from '../services/product.service';

type ProductIdParams = {
  id: string;
};

/*
 * ============================================================
 * CREATE PRODUCT
 * ============================================================
 *
 * Creates:
 * - Product
 * - Initial ProductVariant(s)
 *
 * Product service handles the MongoDB transaction.
 */

export const createProductController = async (req: Request, res: Response) => {
  const product = await createProduct(req.body);

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product,
  });
};

/*
 * ============================================================
 * GET ACTIVE PRODUCTS
 * ============================================================
 *
 * Public/customer product listing.
 *
 * Optional query:
 * ?category=category-slug
 */

export const getProductsController = async (req: Request, res: Response) => {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;

  const products = await getProducts(category);

  res.status(200).json({
    success: true,
    data: products,
  });
};

/*
 * ============================================================
 * GET PRODUCT BY ID
 * ============================================================
 */

export const getProductByIdController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await getProductById(req.params.id);

  res.status(200).json({
    success: true,
    data: product,
  });
};

/*
 * ============================================================
 * GET PRODUCT BY SLUG
 * ============================================================
 */

export const getProductBySlugController = async (req: Request<{ slug: string }>, res: Response) => {
  const product = await getProductBySlug(req.params.slug);

  res.status(200).json({
    success: true,
    data: product,
  });
};

/*
 * ============================================================
 * ADMIN - GET PRODUCTS
 * ============================================================
 *
 * Supported statuses:
 * - active
 * - inactive
 * - draft
 * - all
 *
 * Example:
 * ?status=draft
 */

export const getAdminProductsController = async (req: Request, res: Response) => {
  const status =
    req.query.status === 'active' ||
    req.query.status === 'inactive' ||
    req.query.status === 'draft' ||
    req.query.status === 'all'
      ? req.query.status
      : 'all';

  const products = await getAdminProducts(status);

  res.status(200).json({
    success: true,
    data: products,
  });
};

/*
 * ============================================================
 * UPDATE PRODUCT
 * ============================================================
 *
 * Product information only.
 *
 * Product variants are managed separately through
 * ProductVariant endpoints.
 */

export const updateProductController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await updateProduct(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product,
  });
};

/*
 * ============================================================
 * DELETE / DEACTIVATE PRODUCT
 * ============================================================
 *
 * Soft delete:
 * Product status -> inactive
 * Product variants -> inactive
 */

export const deleteProductController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await deleteProduct(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product deactivated successfully',
    data: product,
  });
};

/*
 * ============================================================
 * REACTIVATE PRODUCT
 * ============================================================
 *
 * Product status -> active
 *
 * Variants are NOT automatically reactivated.
 */

export const reactivateProductController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await reactivateProduct(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product reactivated successfully',
    data: product,
  });
};
