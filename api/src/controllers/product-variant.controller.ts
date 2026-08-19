import { Request, Response } from 'express';
import {
  createProductVariant,
  getProductVariants,
  getProductVariantById,
  updateProductVariant,
  deleteProductVariant,
} from '../services/product-variant.service';

type ProductVariantIdParams = {
  id: string;
};

export const createProductVariantController = async (req: Request, res: Response) => {
  const variant = await createProductVariant(req.body);

  res.status(201).json({
    success: true,
    message: 'Product variant created successfully',
    data: variant,
  });
};

export const getProductVariantsController = async (req: Request, res: Response) => {
  const productId = typeof req.query.productId === 'string' ? req.query.productId : undefined;

  const variants = await getProductVariants(productId);

  res.status(200).json({
    success: true,
    data: variants,
  });
};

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
