import { Types } from 'mongoose';

import { Brand, Category, Product, ProductVariant } from '../models';
import { Media } from '../models/media.model';

import type { CreateProductInput, UpdateProductInput } from '../validators/product.validators';

const PRODUCT_MEDIA_FOLDER = 'niirola/products' as const;

/*
 * ============================================================
 * PRODUCT MEDIA
 * ============================================================
 *
 * Admin does NOT send Cloudinary URL/publicId manually.
 *
 * Admin selects media from Media Library using mediaId.
 *
 * Backend:
 *
 * mediaId
 *   ↓
 * Media collection
 *   ↓
 * verify folder + resourceType
 *   ↓
 * resolve secureUrl + publicId
 *   ↓
 * save snapshot inside Product.images
 */

type ProductImageInput = CreateProductInput['images'] | UpdateProductInput['images'];

const resolveProductImages = async (images: ProductImageInput) => {
  if (images === undefined) {
    return undefined;
  }

  if (images.length === 0) {
    return [];
  }

  const mediaIds = images.map((image) => image.mediaId);

  /*
   * Prevent duplicate media IDs from being requested.
   */
  const uniqueMediaIds = [...new Set(mediaIds.map((id) => id.toString()))];

  /*
   * Validate every mediaId before querying MongoDB.
   */
  const invalidMediaId = uniqueMediaIds.find((id) => !Types.ObjectId.isValid(id));

  if (invalidMediaId) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
  }

  const mediaItems = await Media.find({
    _id: {
      $in: uniqueMediaIds,
    },
    folder: PRODUCT_MEDIA_FOLDER,
    resourceType: 'image',
  })
    .select('_id publicId secureUrl resourceType format width height bytes folder altText')
    .lean();

  /*
   * Every requested mediaId must exist.
   */
  if (mediaItems.length !== uniqueMediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
  }

  const mediaMap = new Map(mediaItems.map((media) => [media._id.toString(), media]));

  return images.map((image) => {
    const media = mediaMap.get(image.mediaId.toString());

    if (!media) {
      throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
    }

    return {
      mediaId: media._id,
      url: media.secureUrl,
      publicId: media.publicId,
      alt: image.alt ?? media.altText,
      isPrimary: image.isPrimary,
      sortOrder: image.sortOrder,
    };
  });
};

/*
 * ============================================================
 * CREATE PRODUCT
 * ============================================================
 */

export const createProduct = async (data: CreateProductInput) => {
  /*
   * Resolve selected Media Library images first.
   */
  const resolvedImages = await resolveProductImages(data.images);

  /*
   * Validate brand, category and slug in parallel.
   */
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

  /*
   * Product stores the resolved Media Library snapshot.
   */
  const product = await Product.create({
    name: data.name,
    slug: data.slug,
    description: data.description,
    brand: data.brand,
    category: data.category,
    images: resolvedImages ?? [],
    isActive: data.isActive,
  });

  return product;
};

/*
 * ============================================================
 * GET ACTIVE PRODUCTS
 * ============================================================
 */

export const getProducts = async (categorySlug?: string) => {
  const filter: {
    isActive: boolean;
    category?: Types.ObjectId;
  } = {
    isActive: true,
  };

  if (categorySlug) {
    const category = await Category.findOne({
      slug: categorySlug.toLowerCase(),
      isActive: true,
    }).select('_id');

    if (!category) {
      throw new Error('CATEGORY_NOT_FOUND');
    }

    filter.category = category._id;
  }

  const products = await Product.find(filter)
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

  const productIds = products.map((product) => product._id);

  if (productIds.length === 0) {
    return [];
  }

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
    .filter((product): product is NonNullable<typeof product> => product !== null);
};

/*
 * ============================================================
 * GET PRODUCT BY ID
 * ============================================================
 */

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

/*
 * ============================================================
 * GET PRODUCT BY SLUG
 * ============================================================
 */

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
  }).sort({ createdAt: -1 });

  return {
    ...product.toObject(),
    variants,
  };
};

/*
 * ============================================================
 * ADMIN - GET PRODUCTS
 * ============================================================
 */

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

/*
 * ============================================================
 * UPDATE PRODUCT
 * ============================================================
 */

export const updateProduct = async (productId: string, data: UpdateProductInput) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  /*
   * Validate and resolve Media Library images
   * only when images are included in the update.
   */
  const resolvedImages = await resolveProductImages(data.images);

  /*
   * Validate brand if being changed.
   */
  if (data.brand) {
    const brandExists = await Brand.exists({
      _id: data.brand,
      isActive: true,
    });

    if (!brandExists) {
      throw new Error('BRAND_NOT_FOUND');
    }
  }

  /*
   * Validate category if being changed.
   */
  if (data.category) {
    const categoryExists = await Category.exists({
      _id: data.category,
      isActive: true,
    });

    if (!categoryExists) {
      throw new Error('CATEGORY_NOT_FOUND');
    }
  }

  /*
   * Validate slug uniqueness.
   */
  if (data.slug && data.slug !== product.slug) {
    const existingSlug = await Product.exists({
      slug: data.slug,
      _id: { $ne: productId },
    });

    if (existingSlug) {
      throw new Error('PRODUCT_SLUG_ALREADY_EXISTS');
    }
  }

  /*
   * Deactivating a product also deactivates its variants.
   */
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

  /*
   * Assign normal fields.
   */
  const { images: _images, ...productData } = data;

  Object.assign(product, productData);

  /*
   * IMPORTANT:
   *
   * Use .set() instead of:
   *
   * product.images = resolvedImages
   *
   * because Mongoose treats images as a DocumentArray.
   */
  if (resolvedImages !== undefined) {
    product.set('images', resolvedImages);
  }

  return product.save();
};

/*
 * ============================================================
 * DELETE / DEACTIVATE PRODUCT
 * ============================================================
 */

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

/*
 * ============================================================
 * REACTIVATE PRODUCT
 * ============================================================
 */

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
