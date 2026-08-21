import { Types } from 'mongoose';
import { Product, ProductVariant } from '../models';
import {
  CreateProductVariantInput,
  UpdateProductVariantInput,
} from '../validators/product-variant.validators';

export const createProductVariant = async (data: CreateProductVariantInput) => {
  if (!Types.ObjectId.isValid(data.product)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const [productExists, existingSku] = await Promise.all([
    Product.exists({
      _id: data.product,
      isActive: true,
    }),

    ProductVariant.exists({
      sku: data.sku,
    }),
  ]);

  if (!productExists) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  if (existingSku) {
    throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
  }

  const variant = await ProductVariant.create({
    product: data.product,
    sku: data.sku,
    price: data.price,
    discountPrice: data.discountPrice,
    stockQuantity: data.stockQuantity,
    attributes: data.attributes,
    images: data.images,
    isActive: data.isActive,
  });

  return variant;
};

export const getProductVariants = async (productId?: string) => {
  const filter: {
    isActive: boolean;
    product?: string;
  } = {
    isActive: true,
  };

  if (productId) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new Error('INVALID_PRODUCT_ID');
    }

    filter.product = productId;
  }

  return ProductVariant.find(filter).populate('product', 'name slug').sort({ createdAt: -1 });
};

export const getProductVariantById = async (variantId: string) => {
  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const variant = await ProductVariant.findOne({
    _id: variantId,
    isActive: true,
  }).populate('product', 'name slug');

  if (!variant) {
    throw new Error('PRODUCT_VARIANT_NOT_FOUND');
  }

  return variant;
};

export const updateProductVariant = async (variantId: string, data: UpdateProductVariantInput) => {
  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const variant = await ProductVariant.findById(variantId);

  if (!variant) {
    throw new Error('PRODUCT_VARIANT_NOT_FOUND');
  }

  if (data.product) {
    if (!Types.ObjectId.isValid(data.product)) {
      throw new Error('INVALID_PRODUCT_ID');
    }

    const productExists = await Product.exists({
      _id: data.product,
      isActive: true,
    });

    if (!productExists) {
      throw new Error('PRODUCT_NOT_FOUND');
    }
  }

  if (data.sku && data.sku !== variant.sku) {
    const existingSku = await ProductVariant.exists({
      sku: data.sku,
      _id: { $ne: variantId },
    });

    if (existingSku) {
      throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
    }
  }

  const finalPrice = data.price ?? variant.price;

  const finalDiscountPrice =
    data.discountPrice !== undefined ? data.discountPrice : variant.discountPrice;

  if (finalDiscountPrice != null && finalDiscountPrice > finalPrice) {
    throw new Error('DISCOUNT_PRICE_CANNOT_BE_GREATER_THAN_PRICE');
  }

  // Variant can only be active if its product is active
  if (data.isActive === true) {
    const productId = data.product ?? variant.product;

    const productExists = await Product.exists({
      _id: productId,
      isActive: true,
    });

    if (!productExists) {
      throw new Error('PRODUCT_NOT_FOUND');
    }
  }

  Object.assign(variant, data);

  return variant.save();
};

export const getAdminProductVariants = async (
  status: 'active' | 'inactive' | 'all' = 'all',
  productId?: string,
) => {
  const filter: {
    isActive?: boolean;
    product?: string;
  } = {};

  if (status === 'active') {
    filter.isActive = true;
  }

  if (status === 'inactive') {
    filter.isActive = false;
  }

  if (productId) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new Error('INVALID_PRODUCT_ID');
    }

    filter.product = productId;
  }

  return ProductVariant.find(filter).populate('product', 'name slug').sort({ createdAt: -1 });
};

export const deleteProductVariant = async (variantId: string) => {
  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const variant = await ProductVariant.findOne({
    _id: variantId,
    isActive: true,
  });

  if (!variant) {
    throw new Error('PRODUCT_VARIANT_NOT_FOUND');
  }

  variant.isActive = false;

  await variant.save();

  return variant;
};
export const reactivateProductVariant = async (variantId: string) => {
  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const variant = await ProductVariant.findOne({
    _id: variantId,
    isActive: false,
  });

  if (!variant) {
    throw new Error('PRODUCT_VARIANT_NOT_FOUND');
  }

  const productExists = await Product.exists({
    _id: variant.product,
    isActive: true,
  });

  if (!productExists) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  variant.isActive = true;

  await variant.save();

  return variant;
};
