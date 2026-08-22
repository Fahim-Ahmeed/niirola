import { Types } from 'mongoose';
import { Brand, Category, Product, ProductVariant } from '../models';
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
  const products = await Product.find({
    isActive: true,
  })
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

  const productIds = products.map((product) => product._id);

  const activeVariants = await ProductVariant.find({
    product: { $in: productIds },
    isActive: true,
    stockQuantity: { $gt: 0 },
  }).sort({ createdAt: -1 });

  const variantsByProduct = new Map<string, typeof activeVariants>();

  for (const variant of activeVariants) {
    const productId = variant.product.toString();

    const existing = variantsByProduct.get(productId);

    if (existing) {
      existing.push(variant);
    } else {
      variantsByProduct.set(productId, [variant]);
    }
  }

  return products
    .map((product) => {
      const variants = variantsByProduct.get(product._id.toString()) ?? [];

      if (variants.length === 0) {
        return null;
      }

      const representativeVariant = variants.reduce((lowest, current) => {
        const lowestPrice = lowest.discountPrice ?? lowest.price;

        const currentPrice = current.discountPrice ?? current.price;

        return currentPrice < lowestPrice ? current : lowest;
      });

      return {
        ...product.toObject(),
        representativeVariant,
      };
    })
    .filter((product) => product !== null);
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

  const variants = await ProductVariant.find({
    product: productId,
    isActive: true,
  }).sort({ createdAt: -1 });

  return {
    ...product.toObject(),
    variants,
  };
};
export const getProductBySlug = async (slug: string) => {
  const product = await Product.findOne({
    slug,
    isActive: true,
  })
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug');

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  const variants = await ProductVariant.find({
    product: product._id,
    isActive: true,
  });

  return {
    ...product.toObject(),
    variants,
  };
};
export const getAdminProducts = async (status: 'active' | 'inactive' | 'all' = 'all') => {
  const filter: { isActive?: boolean } = {};

  if (status === 'active') {
    filter.isActive = true;
  }

  if (status === 'inactive') {
    filter.isActive = false;
  }

  return Product.find(filter)
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });
};

export const updateProduct = async (productId: string, data: UpdateProductInput) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findById(productId);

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

  if (data.isActive === false) {
    await ProductVariant.updateMany(
      {
        product: productId,
        isActive: true,
      },
      {
        $set: {
          isActive: false,
        },
      },
    );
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

export const reactivateProduct = async (productId: string) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: false,
  });

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  product.isActive = true;

  await product.save();

  return product;
};
