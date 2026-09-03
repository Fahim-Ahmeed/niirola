import { Types, startSession } from 'mongoose';

import { Brand, Category, Product, ProductVariant } from '../models';
import { Media } from '../models/media.model';

import type { CreateProductInput, UpdateProductInput } from '../validators/product.validators';

const PRODUCT_MEDIA_FOLDER = 'niirola/products' as const;
const VARIANT_MEDIA_FOLDER = 'niirola/product-variants' as const;

/*
 * ============================================================
 * PRODUCT IMAGE TYPES
 * ============================================================
 */

type ProductImageInput = CreateProductInput['images'] | UpdateProductInput['images'];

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

const resolveProductImages = async (images: ProductImageInput) => {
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
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
  }

  /*
   * Validate every mediaId before querying MongoDB.
   */
  const invalidMediaId = uniqueMediaIds.find((id) => !Types.ObjectId.isValid(id));

  if (invalidMediaId) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
  }

  /*
   * Resolve only product images from
   * the correct Media Library folder.
   */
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
 * VARIANT MEDIA
 * ============================================================
 *
 * Initial ProductVariant images are also selected
 * from the Media Library using mediaId.
 *
 * Backend:
 *
 * mediaId
 *   ↓
 * Media collection
 *   ↓
 * verify niirola/product-variants folder
 *   ↓
 * resolve secureUrl + publicId
 *   ↓
 * save snapshot inside ProductVariant.images
 */

type VariantImageInput = CreateProductInput['variants'][number]['images'];

const resolveVariantImages = async (images: VariantImageInput) => {
  if (!images || images.length === 0) {
    return [];
  }

  /*
   * Prevent duplicate media IDs.
   */
  const mediaIds = images.map((image) => image.mediaId);

  const uniqueMediaIds = [...new Set(mediaIds.map((id) => id.toString()))];

  if (uniqueMediaIds.length !== mediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_VARIANT');
  }

  /*
   * Validate every mediaId before querying MongoDB.
   */
  const invalidMediaId = uniqueMediaIds.find((id) => !Types.ObjectId.isValid(id));

  if (invalidMediaId) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_VARIANT');
  }

  /*
   * If variant images are provided,
   * exactly one must be primary.
   */
  const primaryImageCount = images.filter((image) => image.isPrimary === true).length;

  if (primaryImageCount !== 1) {
    throw new Error('VARIANT_PRIMARY_IMAGE_REQUIRED');
  }

  /*
   * Resolve only variant images from
   * the correct Media Library folder.
   */
  const mediaItems = await Media.find({
    _id: {
      $in: uniqueMediaIds,
    },
    folder: VARIANT_MEDIA_FOLDER,
    resourceType: 'image',
  })
    .select('_id publicId secureUrl resourceType format width height bytes folder altText')
    .lean();

  /*
   * Every requested mediaId must exist.
   */
  if (mediaItems.length !== uniqueMediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_VARIANT');
  }

  const mediaMap = new Map(mediaItems.map((media) => [media._id.toString(), media]));

  return images.map((image) => {
    const media = mediaMap.get(image.mediaId.toString());

    if (!media) {
      throw new Error('MEDIA_NOT_ALLOWED_FOR_VARIANT');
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
 * PRODUCT IMAGE VALIDATION
 * ============================================================
 */

const validateProductImages = (images: CreateProductInput['images']) => {
  /*
   * Product must have at least one image.
   */
  if (images.length === 0) {
    throw new Error('PRODUCT_IMAGE_REQUIRED');
  }

  /*
   * Exactly one image must be primary.
   */
  const primaryImageCount = images.filter((image) => image.isPrimary === true).length;

  if (primaryImageCount !== 1) {
    throw new Error('PRODUCT_PRIMARY_IMAGE_REQUIRED');
  }
};

/*
 * ============================================================
 * CREATE PRODUCT
 * ============================================================
 *
 * Product is the parent/business/content entity.
 *
 * ProductVariant is the sellable/inventory entity.
 *
 * Product + initial variants are created atomically.
 *
 * IMPORTANT:
 *
 * MongoDB transaction operations are intentionally executed
 * sequentially.
 *
 * Do NOT use Promise.all() for database operations inside
 * an active transaction.
 */

export const createProduct = async (data: CreateProductInput) => {
  /*
   * ----------------------------------------------------------
   * VALIDATION BEFORE TRANSACTION
   * ----------------------------------------------------------
   *
   * These validations do not modify the database, so there is
   * no reason to keep them inside the transaction.
   */

  validateProductImages(data.images);

  if (!data.variants?.length) {
    throw new Error('PRODUCT_VARIANT_REQUIRED');
  }

  /*
   * ----------------------------------------------------------
   * RESOLVE PRODUCT MEDIA BEFORE TRANSACTION
   * ----------------------------------------------------------
   *
   * Media Library is only being read.
   *
   * It does not need to participate in the Product +
   * ProductVariant transaction.
   */

  const resolvedImages = await resolveProductImages(data.images);

  /*
   * ----------------------------------------------------------
   * NORMALIZE + VALIDATE VARIANT SKUS
   * ----------------------------------------------------------
   */

  const variantSkus = data.variants.map((variant) => variant.sku.trim().toUpperCase());

  /*
   * Prevent duplicate SKUs inside the same request.
   */

  const uniqueSkus = [...new Set(variantSkus)];

  if (uniqueSkus.length !== variantSkus.length) {
    throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
  }

  /*
   * ----------------------------------------------------------
   * RESOLVE VARIANT MEDIA BEFORE TRANSACTION
   * ----------------------------------------------------------
   *
   * No database write happens here.
   */

  /*
   * IMPORTANT:
   *
   * Explicitly type the array using the actual return type
   * of resolveVariantImages().
   *
   * This prevents TypeScript from inferring any[].
   */
  const resolvedVariantImagesList: Awaited<ReturnType<typeof resolveVariantImages>>[] = [];

  for (const variant of data.variants) {
    /*
     * Discount price validation.
     */

    if (variant.discountPrice !== undefined && variant.discountPrice > variant.price) {
      throw new Error('DISCOUNT_PRICE_CANNOT_BE_GREATER_THAN_PRICE');
    }

    /*
     * Buying price validation.
     */

    if (variant.buyingPrice > variant.price) {
      throw new Error('BUYING_PRICE_CANNOT_BE_GREATER_THAN_PRICE');
    }

    /*
     * Resolve variant images sequentially.
     */

    const resolvedVariantImages = await resolveVariantImages(variant.images);

    resolvedVariantImagesList.push(resolvedVariantImages);
  }

  /*
   * ----------------------------------------------------------
   * START TRANSACTION
   * ----------------------------------------------------------
   */

  const session = await startSession();

  try {
    session.startTransaction();

    /*
     * --------------------------------------------------------
     * VALIDATE BRAND
     * --------------------------------------------------------
     */

    const brandExists = await Brand.exists({
      _id: data.brand,
      isActive: true,
    }).session(session);

    if (!brandExists) {
      throw new Error('BRAND_NOT_FOUND');
    }

    /*
     * --------------------------------------------------------
     * VALIDATE CATEGORY
     * --------------------------------------------------------
     */

    const categoryExists = await Category.exists({
      _id: data.category,
      isActive: true,
    }).session(session);

    if (!categoryExists) {
      throw new Error('CATEGORY_NOT_FOUND');
    }

    /*
     * --------------------------------------------------------
     * VALIDATE PRODUCT SLUG
     * --------------------------------------------------------
     */

    const existingSlug = await Product.exists({
      slug: data.slug,
    }).session(session);

    if (existingSlug) {
      throw new Error('PRODUCT_SLUG_ALREADY_EXISTS');
    }

    /*
     * --------------------------------------------------------
     * CHECK EXISTING VARIANT SKUS
     * --------------------------------------------------------
     */

    const existingVariant = await ProductVariant.exists({
      sku: {
        $in: variantSkus,
      },
    }).session(session);

    if (existingVariant) {
      throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
    }

    /*
     * --------------------------------------------------------
     * CREATE PRODUCT
     * --------------------------------------------------------
     */

    const product = new Product({
      name: data.name,
      slug: data.slug,
      shortDescription: data.shortDescription,
      description: data.description,
      brand: data.brand,
      category: data.category,
      status: data.status ?? 'active',
      condition: data.condition ?? 'new',
      videoUrl: data.videoUrl,
      images: resolvedImages ?? [],
      attributes: data.attributes ?? {},
      initialSoldCount: data.initialSoldCount ?? 0,
    });

    await product.save({
      session,
    });

    /*
     * --------------------------------------------------------
     * CREATE INITIAL VARIANTS
     * --------------------------------------------------------
     *
     * IMPORTANT:
     *
     * No Promise.all() here.
     *
     * Variant documents are created sequentially.
     */

    const variantDocuments = data.variants.map((variant, index) => ({
      product: product._id,

      sku: variant.sku.trim().toUpperCase(),

      price: variant.price,

      discountPrice: variant.discountPrice,

      buyingPrice: variant.buyingPrice,

      stockQuantity: variant.stockQuantity,

      lowStockThreshold: variant.lowStockThreshold ?? 5,

      unitName: variant.unitName,

      /*
       * Variant attributes are preserved exactly
       * as received from the frontend.
       *
       * Example:
       *
       * {
       *   Color: "Ruby Red",
       *   Shade: "01",
       *   Finish: "Matte"
       * }
       */

      attributes: variant.attributes ?? {},

      images: resolvedVariantImagesList[index] ?? [],

      isActive: variant.isActive ?? true,
    }));

    /*
     * --------------------------------------------------------
     * INSERT VARIANTS
     * --------------------------------------------------------
     */

    await ProductVariant.insertMany(variantDocuments, {
      session,
    });

    /*
     * --------------------------------------------------------
     * COMMIT
     * --------------------------------------------------------
     */

    await session.commitTransaction();

    /*
     * Return created Product.
     *
     * Variants are available through the variant endpoint.
     */

    return product;
  } catch (error) {
    /*
     * Abort only if transaction is still active.
     *
     * This prevents secondary transaction-state errors.
     */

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
 * GET ACTIVE PRODUCTS
 * ============================================================
 */

export const getProducts = async (categorySlug?: string) => {
  const filter: {
    status: 'active';
    category?: Types.ObjectId;
  } = {
    status: 'active',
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
    .sort({
      createdAt: -1,
    });

  const productIds = products.map((product) => product._id);

  if (productIds.length === 0) {
    return [];
  }

  /*
   * Only active + in-stock variants
   * participate in public product listing.
   *
   * buyingPrice is intentionally excluded.
   */
  const activeVariants = await ProductVariant.find({
    product: {
      $in: productIds,
    },
    isActive: true,
    stockQuantity: {
      $gt: 0,
    },
  })
    .select('-buyingPrice')
    .sort({
      createdAt: -1,
    });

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

      /*
       * Cheapest effective price becomes
       * representative variant.
       */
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
  console.log('PRODUCT ID:', productId);
  console.log('OBJECT ID VALID:', Types.ObjectId.isValid(productId));
  console.log('DATABASE:', Product.db.name);
  console.log('COLLECTION:', Product.collection.name);

  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findOne({
    _id: productId,
    status: 'active',
  })
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug');

  console.log('PRODUCT FOUND:', product);

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  /*
   * Public/customer response.
   * buyingPrice is never exposed.
   */
  const variants = await ProductVariant.find({
    product: productId,
    isActive: true,
  })
    .select('-buyingPrice')
    .sort({
      createdAt: -1,
    });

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
    status: 'active',
  })
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug');

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  /*
   * Public/customer response.
   */
  const variants = await ProductVariant.find({
    product: product._id,
    isActive: true,
  })
    .select('-buyingPrice')
    .sort({
      createdAt: -1,
    });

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

export const getAdminProducts = async (status: 'active' | 'inactive' | 'draft' | 'all' = 'all') => {
  const filter: {
    status?: 'active' | 'inactive' | 'draft';
  } = {};

  if (status === 'active' || status === 'inactive' || status === 'draft') {
    filter.status = status;
  }

  return Product.find(filter)
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug')
    .sort({
      createdAt: -1,
    });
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
   * Validate and resolve Media Library
   * images only when images are included.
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
      _id: {
        $ne: productId,
      },
    });

    if (existingSlug) {
      throw new Error('PRODUCT_SLUG_ALREADY_EXISTS');
    }
  }

  /*
   * Deactivating a product also
   * deactivates its variants.
   */
  if (data.status === 'inactive') {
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
   * Separate images because they
   * need .set() for Mongoose DocumentArray.
   */
  const { images: _images, ...productData } = data;

  Object.assign(product, productData);

  /*
   * Resolve and assign product images.
   */
  if (resolvedImages !== undefined) {
    product.set('images', resolvedImages);
  }

  /*
   * Product update does NOT modify variants.
   *
   * Variant CRUD remains handled by
   * productVariant.service.ts.
   */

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
    status: 'active',
  });

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  product.status = 'inactive';

  await product.save();

  /*
   * Deactivate all child variants.
   */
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
    status: {
      $in: ['inactive', 'draft'],
    },
  });

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  product.status = 'active';

  await product.save();

  /*
   * IMPORTANT:
   *
   * Product reactivation does NOT automatically
   * reactivate variants.
   *
   * Admin can explicitly reactivate required
   * variants through ProductVariant management.
   */

  return product;
};
