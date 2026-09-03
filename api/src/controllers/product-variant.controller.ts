import { Request, Response } from 'express';

import {
  createProductVariant,
  getProductVariants,
  getProductVariantById,
  updateProductVariant,
  deleteProductVariant,
  getAdminProductVariants,
  reactivateProductVariant,
} from '../services/product-variant.service';

type ProductVariantIdParams = {
  id: string;
};

/*
 * ============================================================
 * CREATE PRODUCT VARIANT
 * ============================================================
 */

export const createProductVariantController = async (req: Request, res: Response) => {
  const variant = await createProductVariant(req.body);

  res.status(201).json({
    success: true,
    message: 'Product variant created successfully',
    data: variant,
  });
};

/*
 * ============================================================
 * GET PUBLIC PRODUCT VARIANTS
 * ============================================================
 */

export const getProductVariantsController = async (req: Request, res: Response) => {
  const productId = typeof req.query.productId === 'string' ? req.query.productId : undefined;

  const variants = await getProductVariants(productId);

  res.status(200).json({
    success: true,
    data: variants,
  });
};

/*
 * ============================================================
 * GET ADMIN PRODUCT VARIANTS
 * ============================================================
 */

export const getAdminProductVariantsController = async (req: Request, res: Response) => {
  const status =
    req.query.status === 'active' || req.query.status === 'inactive' || req.query.status === 'all'
      ? req.query.status
      : 'all';

  const productId = typeof req.query.productId === 'string' ? req.query.productId : undefined;

  const variants = await getAdminProductVariants(status, productId);

  res.status(200).json({
    success: true,
    data: variants,
  });
};

/*
 * ============================================================
 * GET PRODUCT VARIANT BY ID
 * ============================================================
 */

export const getProductVariantByIdController = async (
  req: Request<ProductVariantIdParams>,
  res: Response,
) => {
  const variant = await getProductVariantById(req.params.id);

  res.status(200).json({
    success: true,
    data: variant,
  });
};

/*
 * ============================================================
 * UPDATE PRODUCT VARIANT
 * ============================================================
 */

export const updateProductVariantController = async (
  req: Request<ProductVariantIdParams>,
  res: Response,
) => {
  const variant = await updateProductVariant(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Product variant updated successfully',
    data: variant,
  });
};

/*
 * ============================================================
 * DEACTIVATE PRODUCT VARIANT
 * ============================================================
 */

export const deleteProductVariantController = async (
  req: Request<ProductVariantIdParams>,
  res: Response,
) => {
  const variant = await deleteProductVariant(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product variant deactivated successfully',
    data: variant,
  });
};

/*
 * ============================================================
 * REACTIVATE PRODUCT VARIANT
 * ============================================================
 */

export const reactivateProductVariantController = async (
  req: Request<ProductVariantIdParams>,
  res: Response,
) => {
  const variant = await reactivateProductVariant(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product variant reactivated successfully',
    data: variant,
  });
};
