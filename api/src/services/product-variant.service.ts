import { Types } from 'mongoose';

import { Media } from '../models/media.model';
import { Product, ProductVariant } from '../models';

import type {
  CreateProductVariantInput,
  UpdateProductVariantInput,
} from '../validators/product-variant.validators';

const MEDIA_FOLDER = 'niirola/product-variants' as const;

/*
 * ============================================================
 * VARIANT MEDIA
 * ============================================================
 *
 * Admin sends mediaId only.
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
 * save snapshot inside ProductVariant.images
 */

type VariantImageInput = CreateProductVariantInput['images'] | UpdateProductVariantInput['images'];

const resolveVariantImages = async (images: VariantImageInput) => {
  if (images === undefined) {
    return undefined;
  }

  if (images.length === 0) {
    return [];
  }

  const mediaIds = images.map((image) => image.mediaId);

  /*
   * Prevent duplicate media IDs.
   */
  const uniqueMediaIds = [...new Set(mediaIds.map((id) => id.toString()))];

  if (uniqueMediaIds.length !== mediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT');
  }

  /*
   * Validate every mediaId before querying MongoDB.
   */
  const invalidMediaId = uniqueMediaIds.find((id) => !Types.ObjectId.isValid(id));

  if (invalidMediaId) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT');
  }

  /*
   * Only variant media is allowed.
   */
  const mediaItems = await Media.find({
    _id: {
      $in: uniqueMediaIds,
    },
    folder: MEDIA_FOLDER,
    resourceType: 'image',
  })
    .select('_id publicId secureUrl resourceType format width height bytes folder altText')
    .lean();

  /*
   * Every requested mediaId must exist.
   */
  if (mediaItems.length !== uniqueMediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT');
  }

  const mediaMap = new Map(mediaItems.map((media) => [media._id.toString(), media]));

  return images.map((image) => {
    const media = mediaMap.get(image.mediaId.toString());

    if (!media) {
      throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT');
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
 * VARIANT IMAGE VALIDATION
 * ============================================================
 *
 * Variant images are optional.
 *
 * If images are provided:
 * - Exactly one image must be primary.
 * - Duplicate media IDs are not allowed.
 *
 * Validator already performs this validation.
 * Service repeats the critical business rule as
 * a defense-in-depth check.
 */

const validateVariantImages = (images: NonNullable<VariantImageInput>) => {
  if (images.length === 0) {
    return;
  }

  const primaryImageCount = images.filter((image) => image.isPrimary === true).length;

  if (primaryImageCount !== 1) {
    throw new Error('PRODUCT_VARIANT_PRIMARY_IMAGE_REQUIRED');
  }

  const mediaIds = images.map((image) => image.mediaId);

  if (new Set(mediaIds).size !== mediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT');
  }
};

/*
 * ============================================================
 * CREATE PRODUCT VARIANT
 * ============================================================
 *
 * Standalone variant creation.
 *
 * Product must be active.
 */

export const createProductVariant = async (data: CreateProductVariantInput) => {
  if (!Types.ObjectId.isValid(data.product)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  /*
   * Validate variant images before database work.
   */
  validateVariantImages(data.images);

  /*
   * Normalize SKU.
   */
  const normalizedSku = data.sku.trim().toUpperCase();

  /*
   * Validate pricing at service level.
   */
  if (data.discountPrice !== undefined && data.discountPrice > data.price) {
    throw new Error('DISCOUNT_PRICE_CANNOT_BE_GREATER_THAN_PRICE');
  }

  if (data.buyingPrice > data.price) {
    throw new Error('BUYING_PRICE_CANNOT_BE_GREATER_THAN_PRICE');
  }

  /*
   * Check Product and SKU in parallel.
   */
  const [productExists, existingSku] = await Promise.all([
    Product.exists({
      _id: data.product,
      status: 'active',
    }),

    ProductVariant.exists({
      sku: normalizedSku,
    }),
  ]);

  if (!productExists) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  if (existingSku) {
    throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
  }

  /*
   * Resolve Media Library images.
   */
  const resolvedImages = await resolveVariantImages(data.images);

  /*
   * Create Variant.
   */
  const variant = await ProductVariant.create({
    product: data.product,

    sku: normalizedSku,

    price: data.price,

    discountPrice: data.discountPrice,

    buyingPrice: data.buyingPrice,

    stockQuantity: data.stockQuantity,

    lowStockThreshold: data.lowStockThreshold ?? 5,

    unitName: data.unitName,

    attributes: data.attributes ?? {},

    images: resolvedImages ?? [],

    isActive: data.isActive ?? true,
  });

  return variant;
};

/*
 * ============================================================
 * GET ACTIVE PRODUCT VARIANTS
 * ============================================================
 *
 * Public/customer-facing variant list.
 *
 * buyingPrice is intentionally excluded.
 */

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

  return ProductVariant.find(filter).select('-buyingPrice').populate('product', 'name slug').sort({
    createdAt: -1,
  });
};

/*
 * ============================================================
 * GET ACTIVE PRODUCT VARIANT BY ID
 * ============================================================
 *
 * Public/customer-facing response.
 *
 * buyingPrice is intentionally excluded.
 */

export const getProductVariantById = async (variantId: string) => {
  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const variant = await ProductVariant.findOne({
    _id: variantId,
    isActive: true,
  })
    .select('-buyingPrice')
    .populate('product', 'name slug');

  if (!variant) {
    throw new Error('PRODUCT_VARIANT_NOT_FOUND');
  }

  return variant;
};

/*
 * ============================================================
 * UPDATE PRODUCT VARIANT
 * ============================================================
 *
 * Updates:
 * - Product relationship
 * - SKU
 * - Pricing
 * - Buying price
 * - Stock
 * - Low stock threshold
 * - Unit
 * - Attributes
 * - Images
 * - Active status
 */

export const updateProductVariant = async (variantId: string, data: UpdateProductVariantInput) => {
  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const variant = await ProductVariant.findById(variantId);

  if (!variant) {
    throw new Error('PRODUCT_VARIANT_NOT_FOUND');
  }

  /*
   * Validate Product if being changed.
   */
  if (data.product) {
    if (!Types.ObjectId.isValid(data.product)) {
      throw new Error('INVALID_PRODUCT_ID');
    }

    const productExists = await Product.exists({
      _id: data.product,
      status: 'active',
    });

    if (!productExists) {
      throw new Error('PRODUCT_NOT_FOUND');
    }
  }

  /*
   * Normalize and validate SKU.
   */
  const normalizedSku = data.sku ? data.sku.trim().toUpperCase() : variant.sku;

  if (data.sku && normalizedSku !== variant.sku) {
    const existingSku = await ProductVariant.exists({
      sku: normalizedSku,
      _id: {
        $ne: variantId,
      },
    });

    if (existingSku) {
      throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
    }
  }

  /*
   * Calculate final pricing values.
   *
   * This allows validation when only one
   * pricing field is being updated.
   */
  const finalPrice = data.price ?? variant.price;

  const finalDiscountPrice =
    data.discountPrice !== undefined ? data.discountPrice : variant.discountPrice;

  const finalBuyingPrice = data.buyingPrice !== undefined ? data.buyingPrice : variant.buyingPrice;

  /*
   * Discount price cannot exceed regular price.
   */
  if (finalDiscountPrice != null && finalDiscountPrice > finalPrice) {
    throw new Error('DISCOUNT_PRICE_CANNOT_BE_GREATER_THAN_PRICE');
  }

  /*
   * Buying price cannot exceed regular price.
   */
  if (finalBuyingPrice > finalPrice) {
    throw new Error('BUYING_PRICE_CANNOT_BE_GREATER_THAN_PRICE');
  }

  /*
   * If activating a variant:
   *
   * Parent Product must be active.
   */
  if (data.isActive === true) {
    const productId = data.product ?? variant.product;

    const productExists = await Product.exists({
      _id: productId,
      status: 'active',
    });

    if (!productExists) {
      throw new Error('PRODUCT_NOT_FOUND');
    }
  }

  /*
   * Validate and resolve variant images
   * only when images are included.
   */
  if (data.images !== undefined) {
    validateVariantImages(data.images);

    const resolvedImages = await resolveVariantImages(data.images);

    variant.set('images', resolvedImages ?? []);
  }

  /*
   * Separate images because they are resolved
   * into Media Library snapshots.
   */
  const { images: _images, sku: _sku, ...variantData } = data;

  Object.assign(variant, variantData);

  /*
   * Save normalized SKU separately.
   */
  if (data.sku) {
    variant.sku = normalizedSku;
  }

  return variant.save();
};

/*
 * ============================================================
 * ADMIN - GET PRODUCT VARIANTS
 * ============================================================
 *
 * Admin can see buyingPrice.
 *
 * Supported statuses:
 * - active
 * - inactive
 * - all
 *
 * Optional product filter.
 */

export const getAdminProductVariants = async (
  status: 'active' | 'inactive' | 'all' = 'all',
  productId?: string,
) => {
  const filter: {
    isActive?: boolean;
    product?: string;
  } = {};

  if (status === 'active' || status === 'inactive') {
    filter.isActive = status === 'active';
  }

  if (productId) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new Error('INVALID_PRODUCT_ID');
    }

    filter.product = productId;
  }

  /*
   * Do NOT exclude buyingPrice here.
   *
   * This is an admin-only service.
   */
  return ProductVariant.find(filter).populate('product', 'name slug').sort({
    createdAt: -1,
  });
};

/*
 * ============================================================
 * DELETE / DEACTIVATE PRODUCT VARIANT
 * ============================================================
 *
 * Soft delete:
 * isActive -> false
 */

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

/*
 * ============================================================
 * REACTIVATE PRODUCT VARIANT
 * ============================================================
 *
 * Variant can only be reactivated when
 * parent Product is active.
 */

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

  /*
   * Parent Product must be active.
   */
  const productExists = await Product.exists({
    _id: variant.product,
    status: 'active',
  });

  if (!productExists) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  variant.isActive = true;

  await variant.save();

  return variant;
};
