import { Request, Response } from 'express';
import {
  createBrand,
  getBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
} from '../services/brand.service';

type BrandIdParams = {
  id: string;
};

export const createBrandController = async (req: Request, res: Response) => {
  const brand = await createBrand(req.body);

  res.status(201).json({
    success: true,
    message: 'Brand created successfully',
    data: brand,
  });
};

export const getBrandsController = async (_req: Request, res: Response) => {
  const brands = await getBrands();

  res.status(200).json({
    success: true,
    data: brands,
  });
};

export const getBrandByIdController = async (req: Request<BrandIdParams>, res: Response) => {
  const brand = await getBrandById(req.params.id);

  res.status(200).json({
    success: true,
    data: brand,
  });
};

export const updateBrandController = async (req: Request<BrandIdParams>, res: Response) => {
  const brand = await updateBrand(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Brand updated successfully',
    data: brand,
  });
};

export const deleteBrandController = async (req: Request<BrandIdParams>, res: Response) => {
  const brand = await deleteBrand(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Brand deactivated successfully',
    data: brand,
  });
};
