import { Request, Response } from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from '../services/product.service';

type ProductIdParams = {
  id: string;
};

export const createProductController = async (req: Request, res: Response) => {
  const product = await createProduct(req.body);

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product,
  });
};

export const getProductsController = async (_req: Request, res: Response) => {
  const products = await getProducts();

  res.status(200).json({
    success: true,
    data: products,
  });
};

export const getProductByIdController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await getProductById(req.params.id);

  res.status(200).json({
    success: true,
    data: product,
  });
};

export const updateProductController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await updateProduct(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product,
  });
};

export const deleteProductController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await deleteProduct(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product deactivated successfully',
    data: product,
  });
};
