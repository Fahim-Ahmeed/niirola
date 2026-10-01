
import { Types, startSession, type PipelineStage } from 'mongoose';
import {
  getActiveAppearance,
  getActiveAppearanceMap,
} from "./storefront-appearance.service";
import type {
  GetAdminProductsQuery,
  GetProductsQuery,
} from '../validators/product.validators';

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
 */

const resolveProductImages = async (images: ProductImageInput) => {
  if (images === undefined) {
    return undefined;
  }

  if (images.length === 0) {
    return [];
  }

  const mediaIds = images.map((image) => image.mediaId);

  const uniqueMediaIds = [
    ...new Set(mediaIds.map((id) => id.toString())),
  ];

  /*
   * Prevent duplicate media IDs.
   */

  if (uniqueMediaIds.length !== mediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
  }

  /*
   * Validate ObjectIds before querying MongoDB.
   */

  const invalidMediaId = uniqueMediaIds.find(
    (id) => !Types.ObjectId.isValid(id),
  );

  if (invalidMediaId) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
  }

  /*
   * Resolve protected Products system folder.
   */

  const productMediaFolder =
    await getSystemMediaFolderBySlug('products');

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
    .select(
      '_id publicId secureUrl resourceType format width height bytes folder altText',
    )
    .lean();

  /*
   * Every requested mediaId must exist and belong
   * to the Products system folder.
   */

  if (mediaItems.length !== uniqueMediaIds.length) {
    throw new Error('MEDIA_NOT_ALLOWED_FOR_PRODUCT');
  }

  const mediaMap = new Map(
    mediaItems.map((media) => [
      media._id.toString(),
      media,
    ]),
  );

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

type VariantImageInput =
  CreateProductInput['variants'][number]['images'];

const resolveVariantImages = async (
  images: VariantImageInput,
) => {
  if (!images || images.length === 0) {
    return [];
  }

  const mediaIds = images.map((image) => image.mediaId);

  const uniqueMediaIds = [
    ...new Set(mediaIds.map((id) => id.toString())),
  ];

  /*
   * Prevent duplicate media IDs.
   */

  if (uniqueMediaIds.length !== mediaIds.length) {
    throw new Error(
      'MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT',
    );
  }

  /*
   * Validate ObjectIds before querying MongoDB.
   */

  const invalidMediaId = uniqueMediaIds.find(
    (id) => !Types.ObjectId.isValid(id),
  );

  if (invalidMediaId) {
    throw new Error(
      'MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT',
    );
  }

  /*
   * If variant images exist,
   * exactly one must be primary.
   */

  const primaryImageCount = images.filter(
    (image) => image.isPrimary === true,
  ).length;

  if (primaryImageCount !== 1) {
    throw new Error(
      'PRODUCT_VARIANT_PRIMARY_IMAGE_REQUIRED',
    );
  }

  /*
   * Resolve protected Product Variants system folder.
   */

  const variantMediaFolder =
    await getSystemMediaFolderBySlug('product-variants');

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
    .select(
      '_id publicId secureUrl resourceType format width height bytes folder altText',
    )
    .lean();

  if (mediaItems.length !== uniqueMediaIds.length) {
    throw new Error(
      'MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT',
    );
  }

  const mediaMap = new Map(
    mediaItems.map((media) => [
      media._id.toString(),
      media,
    ]),
  );

  return images.map((image) => {
    const media = mediaMap.get(image.mediaId.toString());

    if (!media) {
      throw new Error(
        'MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT',
      );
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

const validateProductImages = (
  images: CreateProductInput['images'],
) => {
  if (images.length === 0) {
    throw new Error('PRODUCT_IMAGE_REQUIRED');
  }

  const primaryImageCount = images.filter(
    (image) => image.isPrimary === true,
  ).length;

  if (primaryImageCount !== 1) {
    throw new Error('PRODUCT_PRIMARY_IMAGE_REQUIRED');
  }
};

/*
 * ============================================================
 * CREATE COMPLETE PRODUCT
 * ============================================================
 */

export const createProduct = async (
  data: CreateProductInput,
) => {
  /*
   * ----------------------------------------------------------
   * VALIDATION BEFORE TRANSACTION
   * ----------------------------------------------------------
   */

  validateProductImages(data.images);

  if (!data.variants?.length) {
    throw new Error('PRODUCT_VARIANT_REQUIRED');
  }

  const hasActiveVariant = data.variants.some(
    (variant) => variant.isActive !== false,
  );

  if (!hasActiveVariant) {
    throw new Error('PRODUCT_VARIANT_REQUIRED');
  }

  /*
   * ----------------------------------------------------------
   * RESOLVE PRODUCT MEDIA
   * ----------------------------------------------------------
   */

  const resolvedImages = await resolveProductImages(
    data.images,
  );

  /*
   * ----------------------------------------------------------
   * NORMALIZE + VALIDATE VARIANT SKUS
   * ----------------------------------------------------------
   */

  const variantSkus = data.variants.map((variant) =>
    variant.sku.trim().toUpperCase(),
  );

  const uniqueSkus = [...new Set(variantSkus)];

  if (uniqueSkus.length !== variantSkus.length) {
    throw new Error(
      'PRODUCT_VARIANT_SKU_ALREADY_EXISTS',
    );
  }

  /*
   * ----------------------------------------------------------
   * RESOLVE VARIANT MEDIA
   * ----------------------------------------------------------
   */

  const resolvedVariantImagesList: Awaited<
    ReturnType<typeof resolveVariantImages>
  >[] = [];

  for (const variant of data.variants) {
    /*
     * Discount price validation.
     */

    if (
      variant.discountPrice !== undefined &&
      variant.discountPrice > variant.price
    ) {
      throw new Error(
        'DISCOUNT_PRICE_CANNOT_BE_GREATER_THAN_PRICE',
      );
    }

    /*
     * Buying price validation.
     */

    if (variant.buyingPrice > variant.price) {
      throw new Error(
        'BUYING_PRICE_CANNOT_BE_GREATER_THAN_PRICE',
      );
    }

    const resolvedVariantImages =
      await resolveVariantImages(variant.images);

    resolvedVariantImagesList.push(
      resolvedVariantImages,
    );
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
const uniqueCategoryIds = [
  ...new Set(data.categories),
];

if (
  uniqueCategoryIds.length !==
  data.categories.length
) {
  throw new Error('DUPLICATE_CATEGORY');
}

const activeCategoryCount =
  await Category.countDocuments({
    _id: {
      $in: uniqueCategoryIds,
    },
    isActive: true,
  }).session(session);

if (
  activeCategoryCount !==
  uniqueCategoryIds.length
) {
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
      throw new Error(
        'PRODUCT_SLUG_ALREADY_EXISTS',
      );
    }

    /*
     * --------------------------------------------------------
     * CHECK EXISTING VARIANT SKUS
     * --------------------------------------------------------
     */

    const existingVariant =
      await ProductVariant.exists({
        sku: {
          $in: variantSkus,
        },
      }).session(session);

    if (existingVariant) {
      throw new Error(
        'PRODUCT_VARIANT_SKU_ALREADY_EXISTS',
      );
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
  descriptionSections: data.descriptionSections,
  brand: data.brand,
  categories: uniqueCategoryIds,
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

    const variantDocuments = data.variants.map(
      (variant, index) => ({
        product: product._id,
        sku: variant.sku.trim().toUpperCase(),
        price: variant.price,
        discountPrice: variant.discountPrice,
        buyingPrice: variant.buyingPrice,
        stockQuantity: variant.stockQuantity,
        lowStockThreshold:
          variant.lowStockThreshold ?? 5,
        unitName: variant.unitName,
        weight: variant.weight,
        attributes: variant.attributes ?? {},
        images:
          resolvedVariantImagesList[index] ?? [],
        isActive: variant.isActive ?? true,
      }),
    );

    await ProductVariant.insertMany(
      variantDocuments,
      {
        session,
      },
    );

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
 */

export const createProductDraft = async (
  data: CreateProductDraftInput,
) => {
  /*
   * Empty images are valid for drafts.
   */

  const resolvedImages =
    await resolveProductImages(data.images);

  /*
   * VALIDATE BRAND IF PROVIDED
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
   * VALIDATE CATEGORY IF PROVIDED
   */

if (data.categories) {
  const uniqueCategoryIds = [
    ...new Set(data.categories),
  ];

  if (
    uniqueCategoryIds.length !==
    data.categories.length
  ) {
    throw new Error('DUPLICATE_CATEGORY');
  }

  const activeCategoryCount =
    await Category.countDocuments({
      _id: {
        $in: uniqueCategoryIds,
      },
      isActive: true,
    });

  if (
    activeCategoryCount !==
    uniqueCategoryIds.length
  ) {
    throw new Error('CATEGORY_NOT_FOUND');
  }
}

  /*
   * VALIDATE SLUG IF PROVIDED
   */

  if (data.slug) {
    const existingSlug = await Product.exists({
      slug: data.slug,
    });

    if (existingSlug) {
      throw new Error(
        'PRODUCT_SLUG_ALREADY_EXISTS',
      );
    }
  }

  /*
   * CREATE DRAFT
   */
const product = new Product({
  name: data.name,
  slug: data.slug,
  shortDescription: data.shortDescription,
  description: data.description,
  descriptionSections: data.descriptionSections,
  brand: data.brand,
  categories: data.categories ?? [],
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

export const getProducts = async (
  query: GetProductsQuery,
) => {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    discount,
    condition,
    sort = 'featured',
    page = 1,
    limit = 12,
    attribute,
  } = query;

  const filter: {
    status: 'active';
      categories?: {
    $in: Types.ObjectId[];
  };
    brand?: Types.ObjectId;
    condition?: 'new' | 'box_packed';
    'rating.average'?: {
      $gte: number;
    };
    $or?: Array<Record<string, unknown>>;
  } = {
    status: 'active',
  };

  if (category) {
    const categoryDoc = await Category.findOne({
      slug: category.toLowerCase().trim(),
      isActive: true,
    }).select('_id');

    if (!categoryDoc) {
      throw new Error('CATEGORY_NOT_FOUND');
    }

    filter.categories = {
      $in: [categoryDoc._id],
    };
  }

  if (brand) {
    const brandDoc = await Brand.findOne({
      slug: brand.toLowerCase().trim(),
      isActive: true,
    }).select('_id');

    if (!brandDoc) {
      throw new Error('BRAND_NOT_FOUND');
    }

    filter.brand = brandDoc._id;
  }

  if (condition) {
    filter.condition = condition;
  }

  if (minRating !== undefined) {
    filter['rating.average'] = {
      $gte: minRating,
    };
  }

  if (search?.trim()) {
    const escapedSearch = escapeRegExp(search.trim());
    const searchRegex = new RegExp(escapedSearch, 'i');

    filter.$or = [
      { name: searchRegex },
      { slug: searchRegex },
      { shortDescription: searchRegex },
      { description: searchRegex },
    ];
  }

  const products = await Product.find(filter)
    .populate('brand', 'name slug logo')
    .populate('categories', 'name slug')
    .sort({
      createdAt: -1,
    });

  if (products.length === 0) {
    return {
      products: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
    };
  }

  const productIds = products.map(
    (product) => product._id,
  );

  const attributeEntries = Object.entries(
    attribute ?? {},
  );

  const variantFilter: Record<string, unknown> = {
    product: {
      $in: productIds,
    },
    isActive: true,
  };

  if (inStock === true) {
    variantFilter.stockQuantity = {
      $gt: 0,
    };
  }

  const variantExpressions: Record<string, unknown>[] = [];

  if (
    minPrice !== undefined ||
    maxPrice !== undefined
  ) {
    const effectivePriceExpression = {
      $cond: [
        {
          $and: [
            {
              $ne: [
                '$discountPrice',
                null,
              ],
            },
            {
              $lt: [
                '$discountPrice',
                '$price',
              ],
            },
          ],
        },
        '$discountPrice',
        '$price',
      ],
    };

    if (minPrice !== undefined) {
      variantExpressions.push({
        $gte: [
          effectivePriceExpression,
          minPrice,
        ],
      });
    }

    if (maxPrice !== undefined) {
      variantExpressions.push({
        $lte: [
          effectivePriceExpression,
          maxPrice,
        ],
      });
    }
  }

  if (discount === true) {
    variantExpressions.push({
      $and: [
        {
          $ne: [
            '$discountPrice',
            null,
          ],
        },
        {
          $lt: [
            '$discountPrice',
            '$price',
          ],
        },
      ],
    });
  }

  if (variantExpressions.length > 0) {
    variantFilter.$expr = {
      $and: variantExpressions,
    };
  }

  const activeVariants =
    await ProductVariant.find(
      variantFilter,
    )
      .select('-buyingPrice')
      .sort({
        createdAt: -1,
      });

  if (activeVariants.length === 0) {
    return {
      products: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: page > 1,
      },
    };
  }

  const variantsByProduct = new Map<
    string,
    typeof activeVariants
  >();

  for (const variant of activeVariants) {
    const productId =
      variant.product.toString();

    const existing =
      variantsByProduct.get(productId);

    if (existing) {
      existing.push(variant);
    } else {
      variantsByProduct.set(
        productId,
        [variant],
      );
    }
  }

  const productResults = products
    .map((product) => {
      let variants =
        variantsByProduct.get(
          product._id.toString(),
        ) ?? [];

      if (variants.length === 0) {
        return null;
      }

      if (attributeEntries.length > 0) {
        const productAttributes =
          product.attributes
            ? Object.fromEntries(
                product.attributes,
              )
            : {};

        const matchesProductAttributes =
          attributeEntries.every(
            ([key, value]) => {
              const productValue =
                productAttributes[key];

              return (
                typeof productValue ===
                  'string' &&
                productValue.toLowerCase() ===
                  value.toLowerCase()
              );
            },
          );

        if (!matchesProductAttributes) {
          variants = variants.filter(
            (variant) => {
              const variantAttributes =
                variant.attributes
                  ? Object.fromEntries(
                      variant.attributes,
                    )
                  : {};

              return attributeEntries.every(
                ([key, value]) => {
                  const variantValue =
                    variantAttributes[key];

                  return (
                    typeof variantValue ===
                      'string' &&
                    variantValue.toLowerCase() ===
                      value.toLowerCase()
                  );
                },
              );
            },
          );

          if (variants.length === 0) {
            return null;
          }
        }
      }

      const representativeVariant =
        variants.reduce(
          (lowest, current) => {
            const lowestPrice =
              getEffectiveVariantPrice(
                lowest,
              );

            const currentPrice =
              getEffectiveVariantPrice(
                current,
              );

            return currentPrice < lowestPrice
              ? current
              : lowest;
          },
        );

      return {
        ...product.toObject(),
        representativeVariant,
      };
    })
    .filter(
      (
        product,
      ): product is NonNullable<
        typeof product
      > => product !== null,
    );

  productResults.sort((a, b) => {
    switch (sort) {
      case 'price_asc':
        return (
          getEffectiveVariantPrice(
            a.representativeVariant,
          ) -
          getEffectiveVariantPrice(
            b.representativeVariant,
          )
        );

      case 'price_desc':
        return (
          getEffectiveVariantPrice(
            b.representativeVariant,
          ) -
          getEffectiveVariantPrice(
            a.representativeVariant,
          )
        );

      case 'rating':
        return (
          (b.rating?.average ?? 0) -
          (a.rating?.average ?? 0)
        );

      case 'best_selling':
        return (
          (b.initialSoldCount ?? 0) -
          (a.initialSoldCount ?? 0)
        );

      case 'newest':
      case 'featured':
      default:
        return (
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
        );
    }
  });

  const total = productResults.length;

  const totalPages = Math.ceil(
    total / limit,
  );

  const startIndex =
    (page - 1) * limit;

  const endIndex =
    startIndex + limit;

  const paginatedProducts =
    productResults.slice(
      startIndex,
      endIndex,
    );

    const appearanceMap = await getActiveAppearanceMap(
  "product",
  paginatedProducts.map((product) => product._id),
);

const productsWithAppearance = paginatedProducts.map((product) => ({
  ...product,
  appearance: appearanceMap.get(product._id.toString()) ?? null,
}));
return {
  products: productsWithAppearance,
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
 * HELPERS
 * ============================================================
 */

function getEffectiveVariantPrice(
  variant: {
    price: number;
    discountPrice?: number | null;
  },
) {
  if (
    variant.discountPrice !== undefined &&
    variant.discountPrice !== null &&
    variant.discountPrice < variant.price
  ) {
    return variant.discountPrice;
  }

  return variant.price;
}

function escapeRegExp(value: string) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&',
  );
}

/*
 * ============================================================
 * GET PRODUCT BY ID
 * ============================================================
 *
 * PUBLIC CUSTOMER ENDPOINT.
 *
 * Only active products are exposed.
 */

export const getProductById = async (
  productId: string,
) => {
  if (
    !Types.ObjectId.isValid(productId)
  ) {
    throw new Error(
      'INVALID_PRODUCT_ID',
    );
  }

  const product =
    await Product.findOne({
      _id: productId,
      status: 'active',
    })
      .populate(
        'brand',
        'name slug logo',
      )
    .populate(
  'categories',
  'name slug',
);

  if (!product) {
    throw new Error(
      'PRODUCT_NOT_FOUND',
    );
  }

  /*
   * Public/customer response.
   *
   * buyingPrice is never exposed.
   */

  const variants =
    await ProductVariant.find({
      product: productId,
      isActive: true,
    })
      .select('-buyingPrice')
      .sort({
        createdAt: -1,
      });
    const appearance = await getActiveAppearance(
  "product",
  product._id,
);  

  return {
    ...product.toObject(),
    variants,
    appearance,
  };
};

/*
 * ============================================================
 * GET PRODUCT BY SLUG
 * ============================================================
 */

export const getProductBySlug = async (
  slug: string,
) => {
  const product =
    await Product.findOne({
      slug,
      status: 'active',
    })
      .populate(
        'brand',
        'name slug logo',
      )
      .populate(
        'categories',
        'name slug',
      );

  if (!product) {
    throw new Error(
      'PRODUCT_NOT_FOUND',
    );
  }

  const variants =
    await ProductVariant.find({
      product: product._id,
      isActive: true,
    })
      .select('-buyingPrice')
      .sort({
        createdAt: -1,
      });
const appearance = await getActiveAppearance(
  "product",
  product._id,
);
  return {
    ...product.toObject(),
    variants,
    appearance,
  };
};

/*
 * ============================================================
 * ADMIN - GET PRODUCTS
 * ============================================================
 */

export const getAdminProducts = async (
  query: GetAdminProductsQuery,
) => {
  const {
    status,
    search,
    sortBy,
    sortOrder,
  } = query;

  const page = Number(
    query.page ?? 1,
  );

  const limit = Number(
    query.limit ?? 12,
  );

  const pipeline: PipelineStage[] = [];

  /*
   * ----------------------------------------------------------
   * STATUS FILTER
   * ----------------------------------------------------------
   */

  if (status !== 'all') {
    pipeline.push({
      $match: {
        status,
      },
    });
  }

  /*
   * ----------------------------------------------------------
   * VARIANT LOOKUP
   * ----------------------------------------------------------
   */

  pipeline.push({
    $lookup: {
      from: 'productvariants',
      let: {
        productId: '$_id',
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: [
                '$product',
                '$$productId',
              ],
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

  /*
   * ----------------------------------------------------------
   * VARIANT SUMMARY
   * ----------------------------------------------------------
   */

  pipeline.push({
    $set: {
      variantSummary: {
        total: {
          $size: '$variants',
        },

        active: {
          $size: {
            $filter: {
              input: '$variants',
              as: 'variant',
              cond: {
                $eq: [
                  '$$variant.isActive',
                  true,
                ],
              },
            },
          },
        },

        inactive: {
          $size: {
            $filter: {
              input: '$variants',
              as: 'variant',
              cond: {
                $eq: [
                  '$$variant.isActive',
                  false,
                ],
              },
            },
          },
        },

        totalStock: {
          $reduce: {
            input: '$variants',
            initialValue: 0,
            in: {
              $add: [
                '$$value',
                '$$this.stockQuantity',
              ],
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
                    $ifNull: [
                      '$$variant.discountPrice',
                      '$$variant.price',
                    ],
                  },
                },
              },
            },
            in: {
              $cond: [
                {
                  $gt: [
                    {
                      $size:
                        '$$prices',
                    },
                    0,
                  ],
                },
                {
                  $min:
                    '$$prices',
                },
                null,
              ],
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
                    $ifNull: [
                      '$$variant.discountPrice',
                      '$$variant.price',
                    ],
                  },
                },
              },
            },
            in: {
              $cond: [
                {
                  $gt: [
                    {
                      $size:
                        '$$prices',
                    },
                    0,
                  ],
                },
                {
                  $max:
                    '$$prices',
                },
                null,
              ],
            },
          },
        },
      },
    },
  });

  /*
   * ----------------------------------------------------------
   * SEARCH
   * ----------------------------------------------------------
   */

  if (search?.trim()) {
    const escapedSearch =
      escapeRegExp(
        search.trim(),
      );

    pipeline.push({
      $match: {
        $or: [
          {
            name: {
              $regex:
                escapedSearch,
              $options: 'i',
            },
          },
          {
            slug: {
              $regex:
                escapedSearch,
              $options: 'i',
            },
          },
          {
            'variants.sku': {
              $regex:
                escapedSearch,
              $options: 'i',
            },
          },
        ],
      },
    });
  }

  /*
   * ----------------------------------------------------------
   * SORT
   * ----------------------------------------------------------
   */

  const direction =
    sortOrder === 'asc'
      ? 1
      : -1;

  let sortStage: Record<
    string,
    1 | -1
  >;

  switch (sortBy) {
    case 'name':
      sortStage = {
        name: direction,
        _id: 1,
      };
      break;

    case 'price':
      sortStage = {
        'variantSummary.lowestPrice':
          direction,
        _id: 1,
      };
      break;

    case 'stock':
      sortStage = {
        'variantSummary.totalStock':
          direction,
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

  /*
   * ----------------------------------------------------------
   * PAGINATION
   * ----------------------------------------------------------
   */

  const skip =
    (page - 1) * limit;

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

        /*
         * ------------------------------------------------------
         * BRAND LOOKUP
         * ------------------------------------------------------
         */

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
            preserveNullAndEmptyArrays:
              true,
          },
        },

        /*
         * ------------------------------------------------------
         * CATEGORY LOOKUP
         * ------------------------------------------------------
         */

        {
          $lookup: {
            from: 'categories',
            localField: 'categories',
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
            as: 'categories',
          },
        },

        /*
         * ------------------------------------------------------
         * REMOVE INTERNAL VARIANTS
         * ------------------------------------------------------
         */

        {
          $project: {
            variants: 0,
          },
        },
      ],
    },
  });

  const [result] =
    await Product.aggregate(
      pipeline,
    );

  const total =
    result?.metadata?.[0]
      ?.total ?? 0;

  const products =
    result?.products ?? [];

  const totalPages =
    Math.ceil(total / limit);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage:
        page < totalPages,
      hasPrevPage:
        page > 1,
    },
  };
};

/*
 * ============================================================
 * UPDATE PRODUCT
 * ============================================================
 */

export const updateProduct = async (
  productId: string,
  data: UpdateProductInput,
) => {
  if (
    !Types.ObjectId.isValid(
      productId,
    )
  ) {
    throw new Error(
      'INVALID_PRODUCT_ID',
    );
  }

  const product =
    await Product.findOne({
      _id: productId,
      status: 'active',
    });

  if (!product) {
    throw new Error(
      'PRODUCT_NOT_FOUND',
    );
  }

  /*
   * Resolve images only when supplied.
   */

  const resolvedImages =
    await resolveProductImages(
      data.images,
    );

  /*
   * Validate brand if changed.
   */

  if (data.brand) {
    const brandExists =
      await Brand.exists({
        _id: data.brand,
        isActive: true,
      });

    if (!brandExists) {
      throw new Error(
        'BRAND_NOT_FOUND',
      );
    }
  }

  /*
   * Validate category if changed.
   */

if (data.categories) {
  const uniqueCategoryIds = [
    ...new Set(data.categories),
  ];

  if (
    uniqueCategoryIds.length !==
    data.categories.length
  ) {
    throw new Error('DUPLICATE_CATEGORY');
  }

  if (uniqueCategoryIds.length > 0) {
    const activeCategoryCount =
      await Category.countDocuments({
        _id: {
          $in: uniqueCategoryIds,
        },
        isActive: true,
      });

    if (
      activeCategoryCount !==
      uniqueCategoryIds.length
    ) {
      throw new Error('CATEGORY_NOT_FOUND');
    }
  }
}

  /*
   * Validate slug uniqueness.
   */

  if (
    data.slug &&
    data.slug !== product.slug
  ) {
    const existingSlug =
      await Product.exists({
        slug: data.slug,
        _id: {
          $ne: productId,
        },
      });

    if (existingSlug) {
      throw new Error(
        'PRODUCT_SLUG_ALREADY_EXISTS',
      );
    }
  }

  /*
   * Images are handled separately.
   */

  const {
    images: _images,
    ...productData
  } = data;

  /*
   * Status is intentionally not updated here.
   */

  delete (
    productData as {
      status?: unknown;
    }
  ).status;

  Object.assign(
    product,
    productData,
  );

  /*
   * Resolve and assign images.
   */

  if (
    resolvedImages !== undefined
  ) {
    product.set(
      'images',
      resolvedImages,
    );
  }

  return product.save();
};

/*
 * ============================================================
 * UPDATE PRODUCT DRAFT
 * ============================================================
 */

export const updateProductDraft =
  async (
    productId: string,
    data: UpdateProductDraftInput,
  ) => {
    if (
      !Types.ObjectId.isValid(
        productId,
      )
    ) {
      throw new Error(
        'INVALID_PRODUCT_ID',
      );
    }

    const product =
      await Product.findOne({
        _id: productId,
        status: 'draft',
      });

    if (!product) {
      throw new Error(
        'PRODUCT_DRAFT_NOT_FOUND',
      );
    }

    /*
     * Resolve images only when supplied.
     */

    const resolvedImages =
      await resolveProductImages(
        data.images,
      );

    /*
     * Validate brand if supplied.
     */

    if (data.brand) {
      const brandExists =
        await Brand.exists({
          _id: data.brand,
          isActive: true,
        });

      if (!brandExists) {
        throw new Error(
          'BRAND_NOT_FOUND',
        );
      }
    }

    /*
     * Validate category if supplied.
     */

if (data.categories) {
  const uniqueCategoryIds = [
    ...new Set(data.categories),
  ];

  if (
    uniqueCategoryIds.length !==
    data.categories.length
  ) {
    throw new Error('DUPLICATE_CATEGORY');
  }

  if (uniqueCategoryIds.length > 0) {
    const activeCategoryCount =
      await Category.countDocuments({
        _id: {
          $in: uniqueCategoryIds,
        },
        isActive: true,
      });

    if (
      activeCategoryCount !==
      uniqueCategoryIds.length
    ) {
      throw new Error('CATEGORY_NOT_FOUND');
    }
  }
}

    /*
     * Validate slug uniqueness.
     */

    if (
      data.slug &&
      data.slug !== product.slug
    ) {
      const existingSlug =
        await Product.exists({
          slug: data.slug,
          _id: {
            $ne: productId,
          },
        });

      if (existingSlug) {
        throw new Error(
          'PRODUCT_SLUG_ALREADY_EXISTS',
        );
      }
    }

    /*
     * Images handled separately.
     */

    const {
      images: _images,
      ...productData
    } = data;

    /*
     * Never allow lifecycle transition
     * through draft update.
     */

    delete (
      productData as {
        status?: unknown;
      }
    ).status;

    Object.assign(
      product,
      productData,
    );

    /*
     * Explicitly preserve draft state.
     */

    product.status = 'draft';

    /*
     * Update images when supplied.
     */

    if (
      resolvedImages !== undefined
    ) {
      product.set(
        'images',
        resolvedImages,
      );
    }

    return product.save();
  };

/*
 * ============================================================
 * PUBLISH PRODUCT
 * ============================================================
 */

export const publishProduct = async (
  productId: string,
) => {
  if (
    !Types.ObjectId.isValid(
      productId,
    )
  ) {
    throw new Error(
      'INVALID_PRODUCT_ID',
    );
  }

  const session =
    await startSession();

  try {
    session.startTransaction();

    /*
     * ONLY DRAFTS CAN BE PUBLISHED
     */

    const product =
      await Product.findOne({
        _id: productId,
        status: 'draft',
      }).session(session);

    if (!product) {
      throw new Error(
        'PRODUCT_DRAFT_NOT_FOUND',
      );
    }

    /*
     * STRICT PRODUCT VALIDATION
     */

    const validation = publishProductValidator.safeParse({
  name: product.name,
  slug: product.slug,
  shortDescription: product.shortDescription,

  description: product.description,

  descriptionSections:
    product.descriptionSections,

  brand: product.brand?.toString(),
 categories: (product.categories ?? []).map(
  (category) => category.toString(),
),
  condition: product.condition,
  videoUrl: product.videoUrl,

  images: product.images.map((image) => ({
    mediaId: image.mediaId.toString(),
    alt: image.alt,
    isPrimary: image.isPrimary,
    sortOrder: image.sortOrder,
  })),

  attributes: product.attributes
    ? Object.fromEntries(product.attributes)
    : {},

  initialSoldCount: product.initialSoldCount,
});

    if (!validation.success) {
      throw new Error(
        'PRODUCT_DRAFT_INCOMPLETE',
      );
    }

    /*
     * VALIDATE BRAND
     */

    const brandExists =
      await Brand.exists({
        _id: product.brand,
        isActive: true,
      }).session(session);

    if (!brandExists) {
      throw new Error(
        'BRAND_NOT_FOUND',
      );
    }

    /*
     * VALIDATE CATEGORY
     */

 const categoryIds = product.categories ?? [];

if (categoryIds.length === 0) {
  throw new Error('CATEGORY_NOT_FOUND');
}

const activeCategoryCount =
  await Category.countDocuments({
    _id: {
      $in: categoryIds,
    },
    isActive: true,
  }).session(session);

if (
  activeCategoryCount !==
  categoryIds.length
) {
  throw new Error(
    'CATEGORY_NOT_FOUND',
  );
}

    /*
     * VALIDATE ACTIVE VARIANT
     */

    const activeVariant =
      await ProductVariant.exists({
        product: product._id,
        isActive: true,
      }).session(session);

    if (!activeVariant) {
      throw new Error(
        'PRODUCT_VARIANT_REQUIRED',
      );
    }

    /*
     * PUBLISH
     */

    product.status = 'active';

    await product.save({
      session,
    });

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
 */

export const deleteProduct = async (
  productId: string,
) => {
  const session =
    await mongoose.startSession();

  try {
    session.startTransaction();

    const product =
      await Product.findById(
        productId,
      ).session(session);

    if (!product) {
      throw new Error(
        'PRODUCT_NOT_FOUND',
      );
    }

    if (
      product.status !== 'active'
    ) {
      throw new Error(
        'PRODUCT_NOT_ACTIVE',
      );
    }

    /*
     * Remember currently active variants.
     */

    const activeVariants =
      await ProductVariant.find({
        product: product._id,
        isActive: true,
      })
        .select('_id')
        .session(session);

    product.deactivatedActiveVariantIds =
      activeVariants.map(
        (variant) => variant._id,
      );

    /*
     * Deactivate all variants.
     */

    await ProductVariant.updateMany(
      {
        product: product._id,
      },
      {
        $set: {
          isActive: false,
        },
      },
      {
        session,
      },
    );

    /*
     * Deactivate product.
     */

    product.status = 'inactive';

    await product.save({
      session,
    });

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
 * DELETE PRODUCT DRAFT
 * ============================================================
 */

export const deleteProductDraft =
  async (
    productId: string,
  ) => {
    if (
      !Types.ObjectId.isValid(
        productId,
      )
    ) {
      throw new Error(
        'INVALID_PRODUCT_ID',
      );
    }

    const product =
      await Product.findOne({
        _id: productId,
        status: 'draft',
      });

    if (!product) {
      throw new Error(
        'PRODUCT_DRAFT_NOT_FOUND',
      );
    }

    await Product.deleteOne({
      _id: productId,
      status: 'draft',
    });

    /*
     * Drafts normally have no variants.
     *
     * Variant lifecycle remains independent.
     */

    return product;
  };

/*
 * ============================================================
 * REACTIVATE PRODUCT
 * ============================================================
 */

export const reactivateProduct =
  async (
    productId: string,
  ) => {
    const session =
      await mongoose.startSession();

    try {
      session.startTransaction();

      const product =
        await Product.findById(
          productId,
        ).session(session);

      if (!product) {
        throw new Error(
          'PRODUCT_NOT_FOUND',
        );
      }

      if (
        product.status !== 'inactive'
      ) {
        throw new Error(
          'PRODUCT_NOT_INACTIVE',
        );
      }

      /*
       * Restore only variants that were active
       * before product deactivation.
       */

      const variantIds =
        product.deactivatedActiveVariantIds ??
        [];

      if (variantIds.length > 0) {
        await ProductVariant.updateMany(
          {
            _id: {
              $in: variantIds,
            },
            product: product._id,
          },
          {
            $set: {
              isActive: true,
            },
          },
          {
            session,
          },
        );
      }

      /*
       * Reactivate product.
       */

      product.status = 'active';

      /*
       * Snapshot has served its purpose.
       */

      product.deactivatedActiveVariantIds =
        [];

      await product.save({
        session,
      });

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

