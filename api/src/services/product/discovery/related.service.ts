import type { PipelineStage } from 'mongoose';
import { Types } from 'mongoose';

import {
  Product,
} from '../../../models';

import {
  getActiveAppearanceMap,
} from '../../storefront-appearance.service';

const DEFAULT_RELATED_LIMIT = 6;
const MAX_RELATED_LIMIT = 8;

interface RelatedProductsResult {
  products: Record<string, unknown>[];
}

const variantEffectivePriceExpression = {
  $cond: [
    {
      $and: [
        {
          $ne: [
            {
              $ifNull: [
                '$discountPrice',
                null,
              ],
            },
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

export const getRelatedProducts = async (
  productId: string,
  limit = DEFAULT_RELATED_LIMIT,
): Promise<RelatedProductsResult> => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const safeLimit = Math.min(
    MAX_RELATED_LIMIT,
    Math.max(1, Number(limit) || DEFAULT_RELATED_LIMIT),
  );

  const currentProduct =
    await Product.findOne({
      _id: productId,
      status: 'active',
    })
      .select(
        '_id brand category categories attributes',
      )
      .lean();

  if (!currentProduct) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  const currentProductId =
    new Types.ObjectId(productId);

  /*
   * ----------------------------------------------------------
   * Current product categories
   *
   * Supports both:
   * - legacy `category`
   * - canonical `categories`
   * ----------------------------------------------------------
   */

  const currentCategoryIds = [
    ...(currentProduct.categories ?? []),
    ...(currentProduct.category
      ? [currentProduct.category]
      : []),
  ].map(
    (id) => new Types.ObjectId(id.toString()),
  );

  const currentBrandId =
    currentProduct.brand
      ? new Types.ObjectId(
          currentProduct.brand.toString(),
        )
      : null;

  /*
   * ----------------------------------------------------------
   * Current product attributes
   *
   * Convert:
   *
   * {
   *   Size: "30ml",
   *   "Skin Type": "All Skin Types"
   * }
   *
   * into comparable key/value tokens.
   * ----------------------------------------------------------
   */

  const currentAttributes =
    currentProduct.attributes
      ? Object.entries(
          currentProduct.attributes instanceof Map
            ? Object.fromEntries(
                currentProduct.attributes.entries(),
              )
            : currentProduct.attributes,
        ).map(
          ([key, value]) =>
            `${key}:${String(value)}`,
        )
      : [];

  const pipeline: PipelineStage[] = [
    /*
     * --------------------------------------------------------
     * Only active products
     * Exclude current product
     * --------------------------------------------------------
     */

    {
      $match: {
        _id: {
          $ne: currentProductId,
        },
        status: 'active',
      },
    },

    /*
     * --------------------------------------------------------
     * Active variants only
     * --------------------------------------------------------
     */

    {
      $lookup: {
        from: 'productvariants',
        let: {
          productId: '$_id',
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  {
                    $eq: [
                      '$product',
                      '$$productId',
                    ],
                  },
                  {
                    $eq: [
                      '$isActive',
                      true,
                    ],
                  },
                ],
              },
            },
          },

          {
            $addFields: {
              effectivePrice:
                variantEffectivePriceExpression,
            },
          },

          {
            $project: {
              buyingPrice: 0,
            },
          },

          {
            $sort: {
              effectivePrice: 1,
              createdAt: 1,
              _id: 1,
            },
          },
        ],
        as: 'activeVariants',
      },
    },

    /*
     * --------------------------------------------------------
     * Product must have at least one active variant
     * --------------------------------------------------------
     */

    {
      $match: {
        $expr: {
          $gt: [
            {
              $size: '$activeVariants',
            },
            0,
          ],
        },
      },
    },

    /*
     * --------------------------------------------------------
     * Representative variant
     * --------------------------------------------------------
     */

    {
      $set: {
        representativeVariant: {
          $arrayElemAt: [
            '$activeVariants',
            0,
          ],
        },
      },
    },

    {
      $set: {
        representativePrice:
          '$representativeVariant.effectivePrice',
      },
    },

    {
      $unset: 'activeVariants',
    },

    /*
     * --------------------------------------------------------
     * Candidate category IDs
     *
     * Supports both category representations.
     * --------------------------------------------------------
     */

    {
      $set: {
        candidateCategoryIds: {
          $setUnion: [
            {
              $ifNull: [
                '$categories',
                [],
              ],
            },
            {
              $cond: [
                {
                  $ne: [
                    {
                      $ifNull: [
                        '$category',
                        null,
                      ],
                    },
                    null,
                  ],
                },
                ['$category'],
                [],
              ],
            },
          ],
        },
      },
    },

    /*
     * --------------------------------------------------------
     * Attribute key/value tokens
     * --------------------------------------------------------
     */

    {
      $set: {
        candidateAttributeTokens: {
          $map: {
            input: {
              $objectToArray: {
                $ifNull: [
                  '$attributes',
                  {},
                ],
              },
            },
            as: 'attribute',
            in: {
              $concat: [
                '$$attribute.k',
                ':',
                {
                  $toString:
                    '$$attribute.v',
                },
              ],
            },
          },
        },
      },
    },

    /*
     * --------------------------------------------------------
     * Scoring
     *
     * Category match       = 100
     * Brand match          = 50
     * Attribute overlap    = 10 each
     * In-stock              = 20
     *
     * This creates a deterministic merchandising signal
     * without adding any new database field.
     * --------------------------------------------------------
     */

    {
      $set: {
        categoryMatchScore: {
          $cond: [
            {
              $gt: [
                {
                  $size: {
                    $setIntersection: [
                      '$candidateCategoryIds',
                      currentCategoryIds,
                    ],
                  },
                },
                0,
              ],
            },
            100,
            0,
          ],
        },

        brandMatchScore:
          currentBrandId
            ? {
                $cond: [
                  {
                    $eq: [
                      '$brand',
                      currentBrandId,
                    ],
                  },
                  50,
                  0,
                ],
              }
            : 0,

        attributeMatchScore: {
          $multiply: [
            {
              $size: {
                $setIntersection: [
                  '$candidateAttributeTokens',
                  currentAttributes,
                ],
              },
            },
            10,
          ],
        },

        stockScore: {
          $cond: [
            {
              $gt: [
                {
                  $ifNull: [
                    '$representativeVariant.stockQuantity',
                    0,
                  ],
                },
                0,
              ],
            },
            20,
            0,
          ],
        },
      },
    },

    {
      $set: {
        relatedScore: {
          $add: [
            '$categoryMatchScore',
            '$brandMatchScore',
            '$attributeMatchScore',
            '$stockScore',
          ],
        },
      },
    },

    /*
     * --------------------------------------------------------
     * Remove internal scoring helpers before response.
     * --------------------------------------------------------
     */

    {
      $unset: [
        'candidateCategoryIds',
        'candidateAttributeTokens',
        'categoryMatchScore',
        'brandMatchScore',
        'attributeMatchScore',
        'stockScore',
      ],
    },

    /*
     * --------------------------------------------------------
     * Populate brand
     * --------------------------------------------------------
     */

    {
      $lookup: {
        from: 'brands',
        localField: 'brand',
        foreignField: '_id',
        as: 'brand',
      },
    },

    {
      $unwind: {
        path: '$brand',
        preserveNullAndEmptyArrays: true,
      },
    },

    /*
     * --------------------------------------------------------
     * Populate categories
     * --------------------------------------------------------
     */

    {
      $lookup: {
        from: 'categories',
        localField: 'categories',
        foreignField: '_id',
        as: 'categories',
      },
    },

    /*
     * --------------------------------------------------------
     * Final ranking
     *
     * 1. Relatedness score
     * 2. Featured product
     * 3. Product priority
     * 4. Newest
     * 5. Stable _id
     * --------------------------------------------------------
     */

    {
      $sort: {
        relatedScore: -1,
        isFeatured: -1,
        priority: -1,
        createdAt: -1,
        _id: 1,
      },
    },

    {
      $limit: safeLimit,
    },

    /*
     * Internal score should never be exposed.
     */

    {
      $unset: 'relatedScore',
    },
  ];

  const products =
    await Product.aggregate(pipeline);

  if (!products.length) {
    return {
      products: [],
    };
  }

  /*
   * ----------------------------------------------------------
   * Product appearance overrides
   * ----------------------------------------------------------
   */

  const appearanceMap =
    await getActiveAppearanceMap(
      'product',
      products.map(
        (product) => product._id,
      ),
    );

  const productsWithAppearance =
    products.map((product) => ({
      ...product,
      appearance:
        appearanceMap.get(
          product._id.toString(),
        ) ?? null,
    }));

  return {
    products: productsWithAppearance,
  };
};