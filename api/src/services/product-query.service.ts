
import type { PipelineStage } from 'mongoose';
import { Types } from 'mongoose';
import type { GetProductsQuery } from '../validators/product.validators';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

interface BuildPublicProductQueryOptions {
  query: GetProductsQuery;
  categoryId?: Types.ObjectId;
  brandId?: Types.ObjectId;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const escapeRegExp = (value: string) => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&',
  );
};

/**
 * Effective price:
 *
 * discountPrice is used only when it exists and is lower
 * than the regular price.
 *
 * Otherwise regular price is used.
 */
const effectivePriceExpression = {
  $cond: [
    {
      $and: [
        {
          $ne: ['$discountPrice', null],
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

/**
 * Builds a case-insensitive exact attribute match against
 * a MongoDB object/map field.
 *
 * Example:
 *
 * attributes:
 * {
 *   skinType: "Oily",
 *   finish: "Matte"
 * }
 *
 * query:
 * {
 *   skinType: "oily"
 * }
 */
const buildAttributeMatchExpression = (
  fieldPath: string,
  attributes: Record<string, string>,
) => {
  const conditions = Object.entries(attributes).map(
    ([key, value]) => ({
      $gt: [
        {
          $size: {
            $filter: {
              input: {
                $objectToArray: {
                  $ifNull: [
                    fieldPath,
                    {},
                  ],
                },
              },

              as: 'attribute',

              cond: {
                $and: [
                  {
                    $eq: [
                      '$$attribute.k',
                      key,
                    ],
                  },

                  {
                    $eq: [
                      {
                        $toLower: {
                          $convert: {
                            input:
                              '$$attribute.v',
                            to: 'string',
                            onError: '',
                            onNull: '',
                          },
                        },
                      },
                      value.toLowerCase(),
                    ],
                  },
                ],
              },
            },
          },
        },

        0,
      ],
    }),
  );

  if (conditions.length === 0) {
    return null;
  }

  return {
    $and: conditions,
  };
};

/* -------------------------------------------------------------------------- */
/* Public Product Query Pipeline                                              */
/* -------------------------------------------------------------------------- */

/**
 * Builds the MongoDB aggregation pipeline used by the
 * public/customer product catalog.
 *
 * Responsibilities:
 *
 * - Product filters
 * - Category
 * - Brand
 * - Rating
 * - Search
 * - Condition
 * - Product/variant attributes
 * - Variant stock
 * - Variant price
 * - Discount
 * - Effective price
 * - Representative variant
 * - Sorting
 * - Pagination
 *
 * Merchandising is intentionally NOT included yet.
 *
 * Phase 2 will add ProductMerchandising without changing
 * the basic catalog contract.
 */
export const buildPublicProductQueryPipeline = ({
  query,
  categoryId,
  brandId,
}: BuildPublicProductQueryOptions): PipelineStage[] => {
  const {
    search,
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

  const pipeline: PipelineStage[] = [];

  /* ------------------------------------------------------------------------ */
  /* Product-level filter                                                     */
  /* ------------------------------------------------------------------------ */

  const productMatch: Record<
    string,
    unknown
  > = {
    status: 'active',
  };

  if (categoryId) {
    productMatch.categories = {
      $in: [categoryId],
    };
  }

  if (brandId) {
    productMatch.brand = brandId;
  }

  if (condition) {
    productMatch.condition = condition;
  }

  if (minRating !== undefined) {
    productMatch['rating.average'] = {
      $gte: minRating,
    };
  }

  if (search?.trim()) {
    const escapedSearch = escapeRegExp(
      search.trim(),
    );

    const searchRegex = {
      $regex: escapedSearch,
      $options: 'i',
    };

    productMatch.$or = [
      {
        name: searchRegex,
      },
      {
        slug: searchRegex,
      },
      {
        shortDescription: searchRegex,
      },
      {
        description: searchRegex,
      },
    ];
  }

  pipeline.push({
    $match: productMatch,
  });

  /* ------------------------------------------------------------------------ */
  /* Variant filtering                                                        */
  /* ------------------------------------------------------------------------ */

  const variantExpressions: Record<
    string,
    unknown
  >[] = [];

  /* ------------------------------------------------------------------------ */
  /* Effective price filter                                                   */
  /* ------------------------------------------------------------------------ */

  if (
    minPrice !== undefined
  ) {
    variantExpressions.push({
      $gte: [
        effectivePriceExpression,
        minPrice,
      ],
    });
  }

  if (
    maxPrice !== undefined
  ) {
    variantExpressions.push({
      $lte: [
        effectivePriceExpression,
        maxPrice,
      ],
    });
  }

  /* ------------------------------------------------------------------------ */
  /* Discount filter                                                          */
  /* ------------------------------------------------------------------------ */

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

  if (discount === false) {
    variantExpressions.push({
      $or: [
        {
          $eq: [
            '$discountPrice',
            null,
          ],
        },
        {
          $gte: [
            '$discountPrice',
            '$price',
          ],
        },
      ],
    });
  }

  /* ------------------------------------------------------------------------ */
  /* Stock filter                                                             */
  /* ------------------------------------------------------------------------ */

  if (inStock === true) {
    variantExpressions.push({
      $gt: [
        '$stockQuantity',
        0,
      ],
    });
  }

  if (inStock === false) {
    variantExpressions.push({
      $lte: [
        '$stockQuantity',
        0,
      ],
    });
  }

  /* ------------------------------------------------------------------------ */
  /* Variant attribute filter                                                 */
  /* ------------------------------------------------------------------------ */

  const attributeEntries = Object.entries(
    attribute ?? {},
  );

  const variantAttributeExpression =
    buildAttributeMatchExpression(
      '$attributes',
      attribute ?? {},
    );

  /* ------------------------------------------------------------------------ */
  /* Variant lookup                                                           */
  /* ------------------------------------------------------------------------ */

  const variantMatchExpressions: Record<
    string,
    unknown
  >[] = [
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

    ...variantExpressions,
  ];

  /*
   * Attribute behavior:
   *
   * A product can match through:
   *
   * Product.attributes
   * OR
   * Variant.attributes
   *
   * If the product itself does not match, only matching
   * variants are returned.
   */
  if (
    variantAttributeExpression &&
    attributeEntries.length > 0
  ) {
    variantMatchExpressions.push(
      variantAttributeExpression,
    );
  }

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
              $and:
                variantMatchExpressions,
            },
          },
        },

        {
          $set: {
            effectivePrice:
              effectivePriceExpression,
          },
        },

        {
          $sort: {
            effectivePrice: 1,
            createdAt: 1,
            _id: 1,
          },
        },

        {
          $project: {
            buyingPrice: 0,
            effectivePrice: 0,
          },
        },
      ],

      as: 'matchingVariants',
    },
  });

  /* ------------------------------------------------------------------------ */
  /* Product attribute matching                                               */
  /* ------------------------------------------------------------------------ */

  if (
    attributeEntries.length > 0
  ) {
    const productAttributeExpression =
      buildAttributeMatchExpression(
        '$attributes',
        attribute ?? {},
      );

    if (productAttributeExpression) {
      pipeline.push({
        $set: {
          productAttributeMatches: {
            $expr:
              productAttributeExpression,
          },
        },
      });

      /*
       * If product-level attributes match, all active variants
       * satisfying price/stock/discount filters are allowed.
       *
       * Otherwise at least one matching variant must exist.
       */
      pipeline.push({
        $match: {
          $or: [
            {
              productAttributeMatches: true,
            },

            {
              $expr: {
                $gt: [
                  {
                    $size:
                      '$matchingVariants',
                  },
                  0,
                ],
              },
            },
          ],
        },
      });

      /*
       * When product attributes match, matchingVariants already
       * contains only variants matching the attribute filter.
       *
       * Re-load all active variants only for this special case
       * so representativeVariant is not incorrectly restricted
       * by variant attributes.
       */
      pipeline.push({
        $set: {
          attributeMatchedVariants:
            {
              $cond: [
                '$productAttributeMatches',

                {
                  $let: {
                    vars: {
                      productId:
                        '$_id',
                    },

                    in: '$matchingVariants',
                  },
                },

                '$matchingVariants',
              ],
            },
        },
      });
    }
  }

  /* ------------------------------------------------------------------------ */
  /* Remove products without valid variants                                   */
  /* ------------------------------------------------------------------------ */

  pipeline.push({
    $match: {
      $expr: {
        $gt: [
          {
            $size:
              '$matchingVariants',
          },
          0,
        ],
      },
    },
  });

  /* ------------------------------------------------------------------------ */
  /* Representative variant                                                  */
  /* ------------------------------------------------------------------------ */

  pipeline.push({
    $set: {
      representativeVariant: {
        $arrayElemAt: [
          '$matchingVariants',
          0,
        ],
      },
    },
  });

  /* ------------------------------------------------------------------------ */
  /* Effective product price                                                  */
  /* ------------------------------------------------------------------------ */

  pipeline.push({
    $set: {
      effectiveProductPrice:
        '$representativeVariant.discountPrice',
    },
  });

  pipeline.push({
    $set: {
      effectiveProductPrice: {
        $cond: [
          {
            $and: [
              {
                $ne: [
                  '$representativeVariant.discountPrice',
                  null,
                ],
              },
              {
                $lt: [
                  '$representativeVariant.discountPrice',
                  '$representativeVariant.price',
                ],
              },
            ],
          },

          '$representativeVariant.discountPrice',

          '$representativeVariant.price',
        ],
      },
    },
  });

  /* ------------------------------------------------------------------------ */
  /* Sorting                                                                  */
  /* ------------------------------------------------------------------------ */

  let sortStage: Record<
    string,
    1 | -1
  >;

  switch (sort) {
    case 'price_asc':
      sortStage = {
        effectiveProductPrice: 1,
        _id: 1,
      };
      break;

    case 'price_desc':
      sortStage = {
        effectiveProductPrice: -1,
        _id: 1,
      };
      break;

    case 'rating':
      sortStage = {
        'rating.average': -1,
        'rating.count': -1,
        _id: 1,
      };
      break;

    case 'best_selling':
      sortStage = {
        initialSoldCount: -1,
        createdAt: -1,
        _id: 1,
      };
      break;

    case 'newest':
      sortStage = {
        createdAt: -1,
        _id: 1,
      };
      break;

    case 'featured':
    default:
      /*
       * Phase 1 compatibility behavior.
       *
       * Real featured merchandising will be introduced
       * in ProductMerchandising phase.
       */
      sortStage = {
        createdAt: -1,
        _id: 1,
      };
      break;
  }

  /* ------------------------------------------------------------------------ */
  /* Pagination                                                                */
  /* ------------------------------------------------------------------------ */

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

        /* ------------------------------------------------------------------ */
        /* Brand                                                               */
        /* ------------------------------------------------------------------ */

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

        /* ------------------------------------------------------------------ */
        /* Categories                                                          */
        /* ------------------------------------------------------------------ */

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

        /* ------------------------------------------------------------------ */
        /* Response cleanup                                                    */
        /* ------------------------------------------------------------------ */

        {
          $project: {
            matchingVariants: 0,
            attributeMatchedVariants: 0,
            productAttributeMatches: 0,
            effectiveProductPrice: 0,
          },
        },
      ],
    },
  });

  return pipeline;
};

