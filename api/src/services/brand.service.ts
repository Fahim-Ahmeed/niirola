import { Types } from 'mongoose';
import { Brand } from '../models';
import { CreateBrandInput, UpdateBrandInput } from '../validators/brand.validators';

export const createBrand = async (data: CreateBrandInput) => {
  const existingBrand = await Brand.findOne({
    $or: [{ name: data.name }, { slug: data.slug }],
  });

  if (existingBrand) {
    if (existingBrand.isActive) {
      if (existingBrand.name === data.name) {
        throw new Error('BRAND_NAME_ALREADY_EXISTS');
      }

      throw new Error('BRAND_SLUG_ALREADY_EXISTS');
    }

    existingBrand.name = data.name;
    existingBrand.slug = data.slug;
    existingBrand.description = data.description;
    existingBrand.logo = data.logo;
    existingBrand.isActive = true;

    return existingBrand.save();
  }

  const brand = await Brand.create({
    name: data.name,
    slug: data.slug,
    description: data.description,
    logo: data.logo,
    isActive: data.isActive,
  });

  return brand;
};

export const getBrands = async () => {
  return Brand.find({
    isActive: true,
  }).sort({
    name: 1,
  });
};

export const getBrandById = async (brandId: string) => {
  if (!Types.ObjectId.isValid(brandId)) {
    throw new Error('INVALID_BRAND_ID');
  }

  const brand = await Brand.findOne({
    _id: brandId,
    isActive: true,
  });

  if (!brand) {
    throw new Error('BRAND_NOT_FOUND');
  }

  return brand;
};

export const updateBrand = async (brandId: string, data: UpdateBrandInput) => {
  if (!Types.ObjectId.isValid(brandId)) {
    throw new Error('INVALID_BRAND_ID');
  }

  const brand = await Brand.findOne({
    _id: brandId,
    isActive: true,
  });

  if (!brand) {
    throw new Error('BRAND_NOT_FOUND');
  }

  if (data.name && data.name !== brand.name) {
    const existingName = await Brand.exists({
      name: data.name,
      _id: { $ne: brandId },
    });

    if (existingName) {
      throw new Error('BRAND_NAME_ALREADY_EXISTS');
    }
  }

  if (data.slug && data.slug !== brand.slug) {
    const existingSlug = await Brand.exists({
      slug: data.slug,
      _id: { $ne: brandId },
    });

    if (existingSlug) {
      throw new Error('BRAND_SLUG_ALREADY_EXISTS');
    }
  }

  Object.assign(brand, data);

  return brand.save();
};

export const deleteBrand = async (brandId: string) => {
  if (!Types.ObjectId.isValid(brandId)) {
    throw new Error('INVALID_BRAND_ID');
  }

  const brand = await Brand.findOne({
    _id: brandId,
    isActive: true,
  });

  if (!brand) {
    throw new Error('BRAND_NOT_FOUND');
  }

  brand.isActive = false;

  await brand.save();

  return brand;
};
