import { Types, startSession } from 'mongoose';

import { Media } from '../models/media.model';
import { Product, ProductVariant } from '../models';
import { getSystemMediaFolderBySlug } from './media-folder.service';
import type {
  CreateProductVariantInput,
  UpdateProductVariantInput,
} from '../validators/product-variant.validators';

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
   * Resolve the protected system media folder.
   *
   * Product Variant media must always belong to:
   * MediaFolder.slug = "product-variants"
   */
  const variantMediaFolder = await getSystemMediaFolderBySlug('product-variants');

  /*
   * Only variant media is allowed.
   */
  const mediaItems = await Media.find({
    _id: {
      $in: uniqueMediaIds,
    },
    folder: variantMediaFolder._id,
    resourceType: 'image',
  })
    .select('_id publicId secureUrl resourceType format width height bytes folder altText')
    .lean();

  /*
   * Every requested mediaId must exist
   * inside the correct system folder.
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
  try {
    const variant = await ProductVariant.create({
      product: data.product,
      sku: normalizedSku,
      price: data.price,
      discountPrice: data.discountPrice,
      buyingPrice: data.buyingPrice,
      stockQuantity: data.stockQuantity,
      lowStockThreshold: data.lowStockThreshold ?? 5,
      unitName: data.unitName,
      weight: data.weight,
      attributes: data.attributes ?? {},
      images: resolvedImages ?? [],
      isActive: data.isActive ?? true,
    });

    return variant;
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
      throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
    }

    throw error;
  }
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

  /*
   * ----------------------------------------------------------
   * PRODUCT FILTER
   * ----------------------------------------------------------
   *
   * If a specific product is requested, that product must
   * exist and must be active.
   * ----------------------------------------------------------
   */

  if (productId) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new Error('INVALID_PRODUCT_ID');
    }

    const productExists = await Product.exists({
      _id: productId,
      status: 'active',
    });

    if (!productExists) {
      return [];
    }

    filter.product = productId;
  }

  /*
   * ----------------------------------------------------------
   * PUBLIC VARIANTS
   * ----------------------------------------------------------
   *
   * Only active variants are returned.
   *
   * When productId is provided, the parent product has already
   * been verified as active above.
   *
   * When no productId is provided, only variants belonging to
   * active products should be returned.
   * ----------------------------------------------------------
   */

  if (!productId) {
    const activeProducts = await Product.find({
      status: 'active',
    })
      .select('_id')
      .lean();

    filter.product = {
      $in: activeProducts.map((product) => product._id),
    } as unknown as string;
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
  }).select('-buyingPrice');

  if (!variant) {
    throw new Error('PRODUCT_VARIANT_NOT_FOUND');
  }

  /*
   * Parent Product must also be active.
   *
   * Product model uses `status`, not `isActive`.
   */
  const product = await Product.findOne({
    _id: variant.product,
    status: 'active',
  }).select('name slug');

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND_FOR_VARIANT');
  }

  return {
    ...variant.toObject(),
    product,
  };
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
 * - Weight
 * - Attributes
 * - Images
 * - Active status
 */

export const updateProductVariant = async (variantId: string, data: UpdateProductVariantInput) => {
  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const session = await startSession();

  try {
    session.startTransaction();

    /*
     * ----------------------------------------------------------
     * FIND VARIANT
     * ----------------------------------------------------------
     */
    const variant = await ProductVariant.findById(variantId).session(session);

    if (!variant) {
      throw new Error('PRODUCT_VARIANT_NOT_FOUND');
    }

    /*
     * ----------------------------------------------------------
     * SERIALIZE VARIANT STATE CHANGES PER PRODUCT
     * ----------------------------------------------------------
     *
     * The parent product is updated inside the same transaction.
     *
     * This serializes concurrent variant activation/deactivation
     * operations for the same product.
     * ----------------------------------------------------------
     */
    const product = await Product.findByIdAndUpdate(
      variant.product,
      {
        $inc: {
          __v: 1,
        },
      },
      {
        session,
        returnDocument: 'after',
      },
    );

    if (!product) {
      throw new Error('PRODUCT_NOT_FOUND_FOR_VARIANT');
    }

    /*
     * ----------------------------------------------------------
     * SKU
     * ----------------------------------------------------------
     */
    const normalizedSku = data.sku ? data.sku.trim().toUpperCase() : variant.sku;

    if (data.sku && normalizedSku !== variant.sku) {
      const existingSku = await ProductVariant.exists({
        sku: normalizedSku,
        _id: {
          $ne: variantId,
        },
      }).session(session);

      if (existingSku) {
        throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
      }
    }

    /*
     * ----------------------------------------------------------
     * FINAL PRICE VALUES
     * ----------------------------------------------------------
     */
    const finalPrice = data.price ?? variant.price;

    const finalDiscountPrice =
      data.discountPrice !== undefined ? data.discountPrice : variant.discountPrice;

    const finalBuyingPrice =
      data.buyingPrice !== undefined ? data.buyingPrice : variant.buyingPrice;

    /*
     * ----------------------------------------------------------
     * BUSINESS RULES
     * ----------------------------------------------------------
     */
    if (finalDiscountPrice != null && finalDiscountPrice > finalPrice) {
      throw new Error('DISCOUNT_PRICE_CANNOT_BE_GREATER_THAN_PRICE');
    }

    if (finalBuyingPrice > finalPrice) {
      throw new Error('BUYING_PRICE_CANNOT_BE_GREATER_THAN_PRICE');
    }

    /*
     * ----------------------------------------------------------
     * LAST ACTIVE VARIANT PROTECTION
     * ----------------------------------------------------------
     *
     * Only applies when:
     *
     * ACTIVE Product
     * ACTIVE Variant
     *        ↓
     * isActive = false
     *
     * The parent product write above serializes concurrent
     * variant state changes for the same product.
     * ----------------------------------------------------------
     */
    if (data.isActive === false && variant.isActive === true) {
      if (product.status === 'active') {
        const activeVariantCount = await ProductVariant.countDocuments({
          product: variant.product,
          isActive: true,
          _id: {
            $ne: variant._id,
          },
        }).session(session);

        if (activeVariantCount === 0) {
          throw new Error('PRODUCT_VARIANT_LAST_ACTIVE_CANNOT_BE_DEACTIVATED');
        }
      }
    }

    /*
     * ----------------------------------------------------------
     * REACTIVATION RULE
     * ----------------------------------------------------------
     *
     * Activation through update is allowed only when the
     * parent product is active.
     *
     * Dedicated reactivateProductVariant() handles activation
     * when the parent product is inactive.
     * ----------------------------------------------------------
     */
    if (data.isActive === true && variant.isActive === false) {
      if (product.status !== 'active') {
        throw new Error('PRODUCT_NOT_FOUND');
      }
    }

    /*
     * ----------------------------------------------------------
     * VARIANT IMAGES
     * ----------------------------------------------------------
     */
    if (data.images !== undefined) {
      validateVariantImages(data.images);

      const resolvedImages = await resolveVariantImages(data.images);

      variant.set('images', resolvedImages ?? []);
    }

    /*
     * ----------------------------------------------------------
     * UPDATE VARIANT
     * ----------------------------------------------------------
     *
     * Product relationship and images/SKU are handled separately.
     * Weight and all other supported fields are assigned here.
     * ----------------------------------------------------------
     */
    const { images: _images, sku: _sku, ...variantData } = data;

    Object.assign(variant, variantData);

    /*
     * SKU is assigned separately because it is normalized.
     */
    if (data.sku) {
      variant.sku = normalizedSku;
    }

    await variant.save({ session });

    await session.commitTransaction();

    return variant;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
      throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
    }

    throw error;
  } finally {
    await session.endSession();
  }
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

  const session = await startSession();

  try {
    session.startTransaction();

    /*
     * ----------------------------------------------------------
     * FIND ACTIVE VARIANT
     * ----------------------------------------------------------
     */
    const variant = await ProductVariant.findOne({
      _id: variantId,
      isActive: true,
    }).session(session);

    if (!variant) {
      throw new Error('PRODUCT_VARIANT_NOT_FOUND');
    }

    /*
     * ----------------------------------------------------------
     * SERIALIZE VARIANT DEACTIVATION PER PRODUCT
     * ----------------------------------------------------------
     *
     * Updating the parent product inside the transaction creates
     * a write conflict between concurrent deactivation requests
     * for the same product.
     *
     * This prevents two requests from both passing the
     * "last active variant" check at the same time.
     * ----------------------------------------------------------
     */
    const product = await Product.findOneAndUpdate(
      {
        _id: variant.product,
        status: 'active',
      },
      {
        $inc: {
          __v: 1,
        },
      },
      {
        session,
        returnDocument: 'after',
      },
    );

    if (!product) {
      throw new Error('PRODUCT_NOT_FOUND_FOR_VARIANT');
    }

    /*
     * ----------------------------------------------------------
     * PREVENT DEACTIVATING THE LAST ACTIVE VARIANT
     * ----------------------------------------------------------
     */
    const activeVariantCount = await ProductVariant.countDocuments({
      product: variant.product,
      isActive: true,
      _id: {
        $ne: variant._id,
      },
    }).session(session);

    if (activeVariantCount === 0) {
      throw new Error('PRODUCT_VARIANT_LAST_ACTIVE_CANNOT_BE_DEACTIVATED');
    }

    /*
     * ----------------------------------------------------------
     * DEACTIVATE VARIANT
     * ----------------------------------------------------------
     */
    variant.isActive = false;

    await variant.save({ session });

    await session.commitTransaction();

    return variant;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * REACTIVATE PRODUCT VARIANT
 * ============================================================
 *
 * Variant can be reactivated when the parent Product is
 * either active or inactive.
 *
 * Draft products cannot have variants reactivated.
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
   * ----------------------------------------------------------
   * PARENT PRODUCT MUST EXIST
   * ----------------------------------------------------------
   *
   * The parent product may currently be ACTIVE or INACTIVE.
   *
   * If the product is inactive, activating the variant first
   * allows the product to satisfy its minimum-variant rule
   * before the product itself is reactivated.
   *
   * If the product is active, the variant can simply be
   * reactivated normally.
   * ----------------------------------------------------------
   */
  const productExists = await Product.exists({
    _id: variant.product,
    status: {
      $in: ['active', 'inactive'],
    },
  });

  if (!productExists) {
    throw new Error('PRODUCT_NOT_FOUND_FOR_VARIANT');
  }

  variant.isActive = true;

  await variant.save();

  return variant;
};
