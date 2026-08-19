import { Types } from 'mongoose';
import { Brand, Category, Product } from '../models';
import { CreateProductInput, UpdateProductInput } from '../validators/product.validators';

export const createProduct = async (data: CreateProductInput) => {
  const [brandExists, categoryExists, existingSlug] = await Promise.all([
    Brand.exists({
      _id: data.brand,
      isActive: true,
    }),

    Category.exists({
      _id: data.category,
      isActive: true,
    }),

    Product.exists({
      slug: data.slug,
    }),
  ]);

  if (!brandExists) {
    throw new Error('BRAND_NOT_FOUND');
  }

  if (!categoryExists) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  if (existingSlug) {
    throw new Error('PRODUCT_SLUG_ALREADY_EXISTS');
  }

  const product = await Product.create({
    name: data.name,
    slug: data.slug,
    description: data.description,
    brand: data.brand,
    category: data.category,
    images: data.images,
    isActive: data.isActive,
  });

  return product;
};

export const getProducts = async () => {
  return Product.find({
    isActive: true,
  })
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });
};

export const getProductById = async (productId: string) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  })
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug');

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  return product;
};

export const updateProduct = async (productId: string, data: UpdateProductInput) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  if (data.brand) {
    const brandExists = await Brand.exists({
      _id: data.brand,
      isActive: true,
    });

    if (!brandExists) {
      throw new Error('BRAND_NOT_FOUND');
    }
  }

  if (data.category) {
    const categoryExists = await Category.exists({
      _id: data.category,
      isActive: true,
    });

    if (!categoryExists) {
      throw new Error('CATEGORY_NOT_FOUND');
    }
  }

  if (data.slug && data.slug !== product.slug) {
    const existingSlug = await Product.exists({
      slug: data.slug,
      _id: { $ne: productId },
    });

    if (existingSlug) {
      throw new Error('PRODUCT_SLUG_ALREADY_EXISTS');
    }
  }

  Object.assign(product, data);

  return product.save();
};

export const deleteProduct = async (productId: string) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  product.isActive = false;

  await product.save();

  return product;
};
