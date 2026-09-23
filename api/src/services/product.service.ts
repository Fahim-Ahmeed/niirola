import { Types, startSession, type PipelineStage } from 'mongoose';
import type { GetAdminProductsQuery } from '../validators/product.validators';
import { Brand, Category, Product, ProductVariant } from '../models';
import { Media } from '../models/media.model';
import { getSystemMediaFolderBySlug } from './media-folder.service';
import {
  publishProductValidator,
  type CreateProductDraftInput,
  type CreateProductInput,
  type UpdateProductDraftInput,
  type UpdateProductInput,
} from '../validators/product.validators';
import mongoose from 'mongoose';
/*
 * ============================================================
 * PRODUCT IMAGE TYPES
 * ============================================================
 */

type ProductImageInput =
  | CreateProductInput['images']
  | UpdateProductInput['images']
  | CreateProductDraftInput['images']
  | UpdateProductDraftInput['images'];

/*
 * ============================================================
 * PRODUCT MEDIA
 * ============================================================
 *
 * Admin selects Media Library items using mediaId.
 *
 * Backend resolves:
 *
 * mediaId
 *   ↓
 * Media collection
 *   ↓
 * validate folder + resourceType
 *   ↓
 * secureUrl + publicId
 *   ↓
 * Product.images snapshot
 */

const resolveProductImages = async (images: ProductImageInput) => {
  if (images === undefined) {
    return undefined;
  }

  if (images.length === 0) {
    return [];
  }

  const mediaIds = images.map((image) => image.mediaId);

  const uniqueMediaIds = [...new Set(mediaIds.map((id) => id.toString()))];

  /*
   * Prevent duplicate media IDs.
   */
  if (uniqueMediaIds.length !== mediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
  }

  /*
   * Validate ObjectIds before querying MongoDB.
   */
  const invalidMediaId = uniqueMediaIds.find((id) => !Types.ObjectId.isValid(id));

  if (invalidMediaId) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
  }

  /*
   * Resolve the protected Products system folder.
   *
   * IMPORTANT:
   * Product media can only come from the Products system folder.
   * Custom Media Library folders are intentionally not accepted.
   */
  const productMediaFolder = await getSystemMediaFolderBySlug('products');

  /*
   * Resolve only product images from the correct
   * Media Library system folder.
   */
  const mediaItems = await Media.find({
    _id: {
      $in: uniqueMediaIds,
    },
    folder: productMediaFolder._id,
    resourceType: 'image',
  })
    .select('_id publicId secureUrl resourceType format width height bytes folder altText')
    .lean();

  /*
   * Every requested mediaId must exist and belong
   * to the Products system folder.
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
 */

type VariantImageInput = CreateProductInput['variants'][number]['images'];

const resolveVariantImages = async (images: VariantImageInput) => {
  if (!images || images.length === 0) {
    return [];
  }

  const mediaIds = images.map((image) => image.mediaId);

  const uniqueMediaIds = [...new Set(mediaIds.map((id) => id.toString()))];

  /*
   * Prevent duplicate media IDs.
   */
  if (uniqueMediaIds.length !== mediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT');
  }

  /*
   * Validate ObjectIds before querying MongoDB.
   */
  const invalidMediaId = uniqueMediaIds.find((id) => !Types.ObjectId.isValid(id));

  if (invalidMediaId) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT');
  }

  /*
   * If variant images exist,
   * exactly one must be primary.
   */
  const primaryImageCount = images.filter((image) => image.isPrimary === true).length;

  if (primaryImageCount !== 1) {
    throw new Error('PRODUCT_VARIANT_PRIMARY_IMAGE_REQUIRED');
  }

  /*
   * Resolve the protected Product Variants system folder.
   */
  const variantMediaFolder = await getSystemMediaFolderBySlug('product-variants');

  /*
   * Resolve only variant images from the correct
   * Media Library system folder.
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
 * PRODUCT IMAGE VALIDATION
 * ============================================================
 *
 * Used by COMPLETE product creation.
 *
 * Drafts intentionally do NOT use this validation because
 * incomplete drafts are allowed to have zero images.
 */

const validateProductImages = (images: CreateProductInput['images']) => {
  if (images.length === 0) {
    throw new Error('PRODUCT_IMAGE_REQUIRED');
  }

  const primaryImageCount = images.filter((image) => image.isPrimary === true).length;

  if (primaryImageCount !== 1) {
    throw new Error('PRODUCT_PRIMARY_IMAGE_REQUIRED');
  }
};

/*
 * ============================================================
 * CREATE COMPLETE PRODUCT
 * ============================================================
 *
 * Existing complete-product flow.
 *
 * Product + initial ProductVariants are created
 * atomically.
 *
 * DO NOT use Promise.all() inside the transaction.
 */

export const createProduct = async (data: CreateProductInput) => {
  /*
   * ----------------------------------------------------------
   * VALIDATION BEFORE TRANSACTION
   * ----------------------------------------------------------
   */

  validateProductImages(data.images);

  if (!data.variants?.length) {
    throw new Error('PRODUCT_VARIANT_REQUIRED');
  }

  const hasActiveVariant = data.variants.some((variant) => variant.isActive !== false);

  if (!hasActiveVariant) {
    throw new Error('PRODUCT_VARIANT_REQUIRED');
  }

  /*
   * ----------------------------------------------------------
   * RESOLVE PRODUCT MEDIA
   * ----------------------------------------------------------
   */

  const resolvedImages = await resolveProductImages(data.images);

  /*
   * ----------------------------------------------------------
   * NORMALIZE + VALIDATE VARIANT SKUS
   * ----------------------------------------------------------
   */

  const variantSkus = data.variants.map((variant) => variant.sku.trim().toUpperCase());

  const uniqueSkus = [...new Set(variantSkus)];

  if (uniqueSkus.length !== variantSkus.length) {
    throw new Error('PRODUCT_VARIANT_SKU_ALREADY_EXISTS');
  }

  /*
   * ----------------------------------------------------------
   * RESOLVE VARIANT MEDIA
   * ----------------------------------------------------------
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

      /*
       * Complete product creation remains active.
       */
      status: 'active',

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
      weight: variant.weight,
      attributes: variant.attributes ?? {},

      images: resolvedVariantImagesList[index] ?? [],

      isActive: variant.isActive ?? true,
    }));

    await ProductVariant.insertMany(variantDocuments, {
      session,
    });

    /*
     * --------------------------------------------------------
     * COMMIT
     * --------------------------------------------------------
     */

    await session.commitTransaction();

    return product;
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
 * CREATE PRODUCT DRAFT
 * ============================================================
 *
 * Creates Product only.
 *
 * NO ProductVariant is created here.
 *
 * Draft may be incomplete.
 */

export const createProductDraft = async (data: CreateProductDraftInput) => {
  /*
   * ----------------------------------------------------------
   * RESOLVE PRODUCT MEDIA
   * ----------------------------------------------------------
   *
   * Empty images are valid for drafts.
   */

  const resolvedImages = await resolveProductImages(data.images);

  /*
   * ----------------------------------------------------------
   * VALIDATE BRAND IF PROVIDED
   * ----------------------------------------------------------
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
   * ----------------------------------------------------------
   * VALIDATE CATEGORY IF PROVIDED
   * ----------------------------------------------------------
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
   * ----------------------------------------------------------
   * VALIDATE SLUG IF PROVIDED
   * ----------------------------------------------------------
   */

  if (data.slug) {
    const existingSlug = await Product.exists({
      slug: data.slug,
    });

    if (existingSlug) {
      throw new Error('PRODUCT_SLUG_ALREADY_EXISTS');
    }
  }

  /*
   * ----------------------------------------------------------
   * CREATE DRAFT
   * ----------------------------------------------------------
   */

  const product = new Product({
    name: data.name,
    slug: data.slug,
    shortDescription: data.shortDescription,
    description: data.description,
    brand: data.brand,
    category: data.category,

    /*
     * Server controls lifecycle state.
     */
    status: 'draft',

    condition: data.condition ?? 'new',

    videoUrl: data.videoUrl,

    images: resolvedImages ?? [],

    attributes: data.attributes ?? {},

    initialSoldCount: data.initialSoldCount ?? 0,
  });

  return product.save();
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
   * participate in public listing.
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
 *
 * PUBLIC CUSTOMER ENDPOINT.
 *
 * Only active products are exposed.
 */

export const getProductById = async (productId: string) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findOne({
    _id: productId,
    status: 'active',
  })
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug');

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  /*
   * Public/customer response.
   *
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

export const getAdminProducts = async (query: GetAdminProductsQuery) => {
  const { status, search, sortBy, sortOrder } = query;
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 12);
  const pipeline: PipelineStage[] = [];

  /* ---------------------------------------------------------------------- */
  /* Status filter                                                          */
  /* ---------------------------------------------------------------------- */

  if (status !== 'all') {
    pipeline.push({
      $match: {
        status,
      },
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Variant lookup                                                         */
  /* ---------------------------------------------------------------------- */

  pipeline.push({
    $lookup: {
      from: 'productvariants',
      let: { productId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ['$product', '$$productId'],
            },
          },
        },
        {
          $project: {
            _id: 1,
            sku: 1,
            price: 1,
            discountPrice: 1,
            stockQuantity: 1,
            isActive: 1,
          },
        },
      ],
      as: 'variants',
    },
  });

  /* ---------------------------------------------------------------------- */
  /* Variant summary                                                        */
  /* ---------------------------------------------------------------------- */

  pipeline.push({
    $set: {
      variantSummary: {
        total: { $size: '$variants' },

        active: {
          $size: {
            $filter: {
              input: '$variants',
              as: 'variant',
              cond: { $eq: ['$$variant.isActive', true] },
            },
          },
        },

        inactive: {
          $size: {
            $filter: {
              input: '$variants',
              as: 'variant',
              cond: { $eq: ['$$variant.isActive', false] },
            },
          },
        },

        totalStock: {
          $reduce: {
            input: '$variants',
            initialValue: 0,
            in: {
              $add: ['$$value', '$$this.stockQuantity'],
            },
          },
        },

        lowestPrice: {
          $let: {
            vars: {
              prices: {
                $map: {
                  input: '$variants',
                  as: 'variant',
                  in: {
                    $ifNull: ['$$variant.discountPrice', '$$variant.price'],
                  },
                },
              },
            },
            in: {
              $cond: [{ $gt: [{ $size: '$$prices' }, 0] }, { $min: '$$prices' }, null],
            },
          },
        },

        highestPrice: {
          $let: {
            vars: {
              prices: {
                $map: {
                  input: '$variants',
                  as: 'variant',
                  in: {
                    $ifNull: ['$$variant.discountPrice', '$$variant.price'],
                  },
                },
              },
            },
            in: {
              $cond: [{ $gt: [{ $size: '$$prices' }, 0] }, { $max: '$$prices' }, null],
            },
          },
        },
      },
    },
  });

  /* ---------------------------------------------------------------------- */
  /* Search                                                                 */
  /* ---------------------------------------------------------------------- */

  if (search?.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    pipeline.push({
      $match: {
        $or: [
          {
            name: {
              $regex: escapedSearch,
              $options: 'i',
            },
          },
          {
            slug: {
              $regex: escapedSearch,
              $options: 'i',
            },
          },
          {
            'variants.sku': {
              $regex: escapedSearch,
              $options: 'i',
            },
          },
        ],
      },
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Sort                                                                   */
  /* ---------------------------------------------------------------------- */

  const direction = sortOrder === 'asc' ? 1 : -1;

  let sortStage: Record<string, 1 | -1>;

  switch (sortBy) {
    case 'name':
      sortStage = {
        name: direction,
        _id: 1,
      };
      break;

    case 'price':
      sortStage = {
        'variantSummary.lowestPrice': direction,
        _id: 1,
      };
      break;

    case 'stock':
      sortStage = {
        'variantSummary.totalStock': direction,
        _id: 1,
      };
      break;

    case 'createdAt':
    default:
      sortStage = {
        createdAt: direction,
        _id: 1,
      };
      break;
  }

  /* ---------------------------------------------------------------------- */
  /* Pagination                                                             */
  /* ---------------------------------------------------------------------- */

  const skip = (page - 1) * limit;

  pipeline.push({
    $facet: {
      metadata: [
        {
          $count: 'total',
        },
      ],

      products: [
        {
          $sort: sortStage,
        },

        {
          $skip: skip,
        },

        {
          $limit: limit,
        },

        /* -------------------------------------------------------------- */
        /* Brand lookup                                                    */
        /* -------------------------------------------------------------- */

        {
          $lookup: {
            from: 'brands',
            localField: 'brand',
            foreignField: '_id',
            pipeline: [
              {
                $project: {
                  _id: 1,
                  name: 1,
                  slug: 1,
                  logo: 1,
                },
              },
            ],
            as: 'brand',
          },
        },

        {
          $unwind: {
            path: '$brand',
            preserveNullAndEmptyArrays: true,
          },
        },

        /* -------------------------------------------------------------- */
        /* Category lookup                                                 */
        /* -------------------------------------------------------------- */

        {
          $lookup: {
            from: 'categories',
            localField: 'category',
            foreignField: '_id',
            pipeline: [
              {
                $project: {
                  _id: 1,
                  name: 1,
                  slug: 1,
                },
              },
            ],
            as: 'category',
          },
        },

        {
          $unwind: {
            path: '$category',
            preserveNullAndEmptyArrays: true,
          },
        },

        /* -------------------------------------------------------------- */
        /* Remove internal aggregation variants                           */
        /* -------------------------------------------------------------- */

        {
          $project: {
            variants: 0,
          },
        },
      ],
    },
  });

  const [result] = await Product.aggregate(pipeline);

  const total = result?.metadata?.[0]?.total ?? 0;
  const products = result?.products ?? [];

  const totalPages = Math.ceil(total / limit);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

/*
 * ============================================================
 * UPDATE PRODUCT
 * ============================================================
 *
 * Normal content update.
 *
 * IMPORTANT:
 *
 * This function does NOT change lifecycle status.
 *
 * Lifecycle operations:
 *
 * draft     → publishProduct()
 * inactive  → reactivateProduct()
 * active    → deleteProduct()
 */

export const updateProduct = async (productId: string, data: UpdateProductInput) => {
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

  /*
   * Resolve images only when supplied.
   */
  const resolvedImages = await resolveProductImages(data.images);

  /*
   * Validate brand if changed.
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
   * Validate category if changed.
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
   * Images are handled separately.
   */
  const { images: _images, ...productData } = data;

  /*
   * Status is intentionally not updated here.
   */
  delete (
    productData as {
      status?: unknown;
    }
  ).status;

  Object.assign(product, productData);

  /*
   * Resolve and assign images.
   */
  if (resolvedImages !== undefined) {
    product.set('images', resolvedImages);
  }

  /*
   * Variant CRUD remains completely
   * independent.
   */

  return product.save();
};

/*
 * ============================================================
 * UPDATE PRODUCT DRAFT
 * ============================================================
 *
 * Only draft products can use this function.
 *
 * Draft may remain incomplete.
 *
 * No ProductVariant operation happens here.
 */

export const updateProductDraft = async (productId: string, data: UpdateProductDraftInput) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findOne({
    _id: productId,
    status: 'draft',
  });

  if (!product) {
    throw new Error('PRODUCT_DRAFT_NOT_FOUND');
  }

  /*
   * Resolve images only when supplied.
   */
  const resolvedImages = await resolveProductImages(data.images);

  /*
   * Validate brand if supplied.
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
   * Validate category if supplied.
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
   * Images handled separately.
   */
  const { images: _images, ...productData } = data;

  /*
   * Never allow lifecycle transition
   * through draft update.
   */
  delete (
    productData as {
      status?: unknown;
    }
  ).status;

  Object.assign(product, productData);

  /*
   * Explicitly preserve draft state.
   */
  product.status = 'draft';

  /*
   * Update images when supplied.
   */
  if (resolvedImages !== undefined) {
    product.set('images', resolvedImages);
  }

  /*
   * No Variant operation.
   */

  return product.save();
};

/*
 * ============================================================
 * PUBLISH PRODUCT
 * ============================================================
 *
 * DRAFT → ACTIVE
 *
 * Product fields are strictly validated.
 *
 * At least one active ProductVariant
 * must exist.
 *
 * This function does NOT create/update variants.
 */

export const publishProduct = async (productId: string) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const session = await startSession();

  try {
    session.startTransaction();

    /*
     * ----------------------------------------------------------
     * ONLY DRAFTS CAN BE PUBLISHED
     * ----------------------------------------------------------
     */
    const product = await Product.findOne({
      _id: productId,
      status: 'draft',
    }).session(session);

    if (!product) {
      throw new Error('PRODUCT_DRAFT_NOT_FOUND');
    }

    /*
     * ----------------------------------------------------------
     * STRICT PRODUCT VALIDATION
     * ----------------------------------------------------------
     */
    const validation = publishProductValidator.safeParse({
      name: product.name,
      slug: product.slug,
      shortDescription: product.shortDescription,
      description: product.description,
      brand: product.brand?.toString(),
      category: product.category?.toString(),
      condition: product.condition,
      videoUrl: product.videoUrl,
      images: product.images.map((image) => ({
        mediaId: image.mediaId.toString(),
        alt: image.alt,
        isPrimary: image.isPrimary,
        sortOrder: image.sortOrder,
      })),
      attributes: product.attributes ? Object.fromEntries(product.attributes) : {},
      initialSoldCount: product.initialSoldCount,
    });

    if (!validation.success) {
      throw new Error('PRODUCT_DRAFT_INCOMPLETE');
    }

    /*
     * ----------------------------------------------------------
     * VALIDATE BRAND
     * ----------------------------------------------------------
     */
    const brandExists = await Brand.exists({
      _id: product.brand,
      isActive: true,
    }).session(session);

    if (!brandExists) {
      throw new Error('BRAND_NOT_FOUND');
    }

    /*
     * ----------------------------------------------------------
     * VALIDATE CATEGORY
     * ----------------------------------------------------------
     */
    const categoryExists = await Category.exists({
      _id: product.category,
      isActive: true,
    }).session(session);

    if (!categoryExists) {
      throw new Error('CATEGORY_NOT_FOUND');
    }

    /*
     * ----------------------------------------------------------
     * VALIDATE ACTIVE VARIANT
     * ----------------------------------------------------------
     */
    const activeVariant = await ProductVariant.exists({
      product: product._id,
      isActive: true,
    }).session(session);

    if (!activeVariant) {
      throw new Error('PRODUCT_VARIANT_REQUIRED');
    }

    /*
     * ----------------------------------------------------------
     * PUBLISH
     * ----------------------------------------------------------
     */
    product.status = 'active';

    await product.save({ session });

    await session.commitTransaction();

    return product;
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
 * DELETE / DEACTIVATE PRODUCT
 * ============================================================
 *
 * ACTIVE → INACTIVE
 *
 * IMPORTANT:
 *
 * A product cannot be deactivated while it has
 * at least one active ProductVariant.
 *
 * ProductVariant lifecycle is managed independently.
 *
 * Therefore:
 *
 * ACTIVE PRODUCT
 *   |
 *   |-- active variant exists → BLOCK
 *   |
 *   `-- no active variant → deactivate product
 */

export const deleteProduct = async (productId: string) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const product = await Product.findById(productId).session(session);

    if (!product) {
      throw new Error('PRODUCT_NOT_FOUND');
    }

    if (product.status !== 'active') {
      throw new Error('PRODUCT_NOT_ACTIVE');
    }

    /**
     * ACTIVE → INACTIVE
     *
     * When a product is deactivated:
     * 1. Remember all currently active variants.
     * 2. Deactivate ALL variants of the product.
     * 3. Deactivate the product.
     *
     * Variants that were already inactive remain inactive
     * after the product is reactivated.
     */

    const activeVariants = await ProductVariant.find({
      product: product._id,
      isActive: true,
    })
      .select('_id')
      .session(session);

    product.deactivatedActiveVariantIds = activeVariants.map((variant) => variant._id);

    await ProductVariant.updateMany(
      {
        product: product._id,
      },
      {
        $set: {
          isActive: false,
        },
      },
      { session },
    );

    product.status = 'inactive';

    await product.save({ session });

    await session.commitTransaction();

    return product;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * DELETE PRODUCT DRAFT
 * ============================================================
 *
 * DRAFT → PERMANENT DELETE
 *
 * Drafts have never been published,
 * so they can be permanently removed.
 */

export const deleteProductDraft = async (productId: string) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findOne({
    _id: productId,
    status: 'draft',
  });

  if (!product) {
    throw new Error('PRODUCT_DRAFT_NOT_FOUND');
  }

  await Product.deleteOne({
    _id: productId,
    status: 'draft',
  });

  /*
   * Normally a draft has no variants.
   *
   * We intentionally do not touch ProductVariant here.
   * Variant lifecycle remains its own responsibility.
   */

  return product;
};

/*
 * ============================================================
 * REACTIVATE PRODUCT
 * ============================================================
 *
 * INACTIVE → ACTIVE
 *
 * Draft cannot be reactivated.
 * Draft must be published.
 */
export const reactivateProduct = async (productId: string) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const product = await Product.findById(productId).session(session);

    if (!product) {
      throw new Error('PRODUCT_NOT_FOUND');
    }

    if (product.status !== 'inactive') {
      throw new Error('PRODUCT_NOT_INACTIVE');
    }

    /**
     * INACTIVE → ACTIVE
     *
     * Restore only the variants that were active
     * immediately before product deactivation.
     *
     * Variants that were already inactive remain inactive.
     */

    const variantIds = product.deactivatedActiveVariantIds ?? [];

    if (variantIds.length > 0) {
      await ProductVariant.updateMany(
        {
          _id: { $in: variantIds },
          product: product._id,
        },
        {
          $set: {
            isActive: true,
          },
        },
        { session },
      );
    }

    product.status = 'active';

    // Snapshot has served its purpose.
    product.deactivatedActiveVariantIds = [];

    await product.save({ session });

    await session.commitTransaction();

    return product;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};
