import { Types } from 'mongoose';
import type { PipelineStage } from 'mongoose';

import { Brand, Category, Product } from '../../../models';
import { getActiveAppearanceMap } from '../../storefront-appearance.service';
import type {
    CatalogQuery,
    CatalogResult,
    ResolvedCatalogQuery,
} from './discovery.types';

import {
    buildProductMatchStage,
} from './filter.service';

import { buildRankingStages } from './ranking.service';
interface CatalogProductDocument {
    _id: Types.ObjectId;
    [key: string]: unknown;
}

interface CatalogAggregationResult {
    metadata: Array<{
        total: number;
    }>;
    products: CatalogProductDocument[];
}
/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const normalizeListQuery = (
    value?: string,
): string[] => {
    if (!value) {
        return [];
    }

    return [
        ...new Set(
            value
                .split(',')
                .map((item) => item.trim().toLowerCase())
                .filter(Boolean),
        ),
    ];
};

const uniqueObjectIds = (
    ids: Types.ObjectId[],
): Types.ObjectId[] => {
    const seen = new Set<string>();

    return ids.filter((id) => {
        const key = id.toString();

        if (seen.has(key)) {
            return false;
        }

        seen.add(key);

        return true;
    });
};

/* -------------------------------------------------------------------------- */
/* Resolve category IDs                                                       */
/* -------------------------------------------------------------------------- */

const resolveCategoryIds = async (
    category?: string,
): Promise<Types.ObjectId[] | undefined> => {
    const slugs = normalizeListQuery(category);

    if (!slugs.length) {
        return undefined;
    }

    const categories = await Category.find({
        slug: {
            $in: slugs,
        },
        isActive: true,
    })
        .select('_id slug')
        .lean();

    /*
     * Preserve the existing API behavior:
     * if a requested category does not exist or is inactive,
     * do not silently return an unfiltered catalog.
     */
    if (categories.length !== slugs.length) {
        throw new Error('CATEGORY_NOT_FOUND');
    }

    return uniqueObjectIds(
        categories.map((item) => item._id),
    );
};

/* -------------------------------------------------------------------------- */
/* Resolve brand IDs                                                          */
/* -------------------------------------------------------------------------- */

const resolveBrandIds = async (
    brand?: string,
): Promise<Types.ObjectId[] | undefined> => {
    const slugs = normalizeListQuery(brand);

    if (!slugs.length) {
        return undefined;
    }

    const brands = await Brand.find({
        slug: {
            $in: slugs,
        },
        isActive: true,
    })
        .select('_id slug')
        .lean();

    /*
     * Preserve the existing API behavior:
     * if a requested brand does not exist or is inactive,
     * do not silently return an unfiltered catalog.
     */
    if (brands.length !== slugs.length) {
        throw new Error('BRAND_NOT_FOUND');
    }

    return uniqueObjectIds(
        brands.map((item) => item._id),
    );
};

/* -------------------------------------------------------------------------- */
/* Resolve query                                                              */
/* -------------------------------------------------------------------------- */
const resolveProductIds = (
    ids?: string,
): Types.ObjectId[] | undefined => {
    const values = normalizeListQuery(ids);

    if (!values.length) {
        return undefined;
    }

    return uniqueObjectIds(
        values.map((id) => new Types.ObjectId(id)),
    );
};
const resolveCatalogQuery = async (
    query: CatalogQuery,
    options?: {
        featuredOnly?: boolean;
    },
): Promise<ResolvedCatalogQuery> => {
   const [
    categoryIds,
    brandIds,
] = await Promise.all([
    resolveCategoryIds(query.category),
    resolveBrandIds(query.brand),
]);

const ids = resolveProductIds(query.ids);

    return {
        search: query.search?.trim(),

        categoryIds,
        brandIds,
        ids,
        minPrice: query.minPrice,
        maxPrice: query.maxPrice,

        minRating: query.minRating,

        inStock: query.inStock,
        discount: query.discount,

        condition: query.condition,
        featuredOnly: options?.featuredOnly ?? false,
        attribute: query.attribute,


        sort: query.sort ?? 'featured',

        page: query.page ?? DEFAULT_PAGE,
        limit: query.limit ?? DEFAULT_LIMIT,
    };
};

/* -------------------------------------------------------------------------- */
/* Effective price expression                                                 */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Effective price expression for $$variant                                  */
/* -------------------------------------------------------------------------- */

const filteredVariantEffectivePriceExpression = {
    $cond: [
        {
            $and: [
                {
                    $ne: [
                        {
                            $ifNull: [
                                '$$variant.discountPrice',
                                null,
                            ],
                        },
                        null,
                    ],
                },
                {
                    $lt: [
                        '$$variant.discountPrice',
                        '$$variant.price',
                    ],
                },
            ],
        },
        '$$variant.discountPrice',
        '$$variant.price',
    ],
};

/* -------------------------------------------------------------------------- */
/* Attribute matching                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Matches all requested attributes against an object.
 *
 * Example:
 *
 * query.attribute = {
 *   shade: 'Red',
 *   size: '100ml',
 * }
 *
 * Every requested key/value pair must exist.
 *
 * Matching is case-insensitive to preserve the previous
 * JavaScript-based catalog behavior.
 */
const buildAttributeMatchExpression = (
    objectExpression: unknown,
    requestedAttributes: Array<
        [string, string]
    >,
): Record<string, unknown> => {
    const objectArray = {
        $objectToArray: {
            $ifNull: [
                objectExpression,
                {},
            ],
        },
    };

    const attributeConditions =
        requestedAttributes.map(
            ([key, value]) => ({
                $anyElementTrue: {
                    $map: {
                        input: objectArray,
                        as: 'attribute',
                        in: {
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
                                                $toString:
                                                    '$$attribute.v',
                                            },
                                        },
                                        value.toLowerCase(),
                                    ],
                                },
                            ],
                        },
                    },
                },
            }),
        );

    return {
        $and: attributeConditions,
    };
};

/* -------------------------------------------------------------------------- */
/* Variant filter expression                                                  */
/* -------------------------------------------------------------------------- */

const buildVariantCondition = (
    query: ResolvedCatalogQuery,
): Record<string, unknown> => {
    const conditions: Record<string, unknown>[] = [
        {
            $eq: [
                '$$variant.isActive',
                true,
            ],
        },
    ];

    /* ------------------------------------------------------------------------ */
    /* Stock                                                                    */
    /* ------------------------------------------------------------------------ */

    if (query.inStock === true) {
        conditions.push({
            $gt: [
                '$$variant.stockQuantity',
                0,
            ],
        });
    }

    if (query.inStock === false) {
        conditions.push({
            $eq: [
                '$$variant.stockQuantity',
                0,
            ],
        });
    }

    /* ------------------------------------------------------------------------ */
    /* Discount                                                                 */
    /* ------------------------------------------------------------------------ */

    const discountedExpression = {
        $and: [
            {
                $ne: [
                    {
                        $ifNull: [
                            '$$variant.discountPrice',
                            null,
                        ],
                    },
                    null,
                ],
            },
            {
                $lt: [
                    '$$variant.discountPrice',
                    '$$variant.price',
                ],
            },
        ],
    };

    if (query.discount === true) {
        conditions.push(
            discountedExpression,
        );
    }

    if (query.discount === false) {
        conditions.push({
            $or: [
                {
                    $eq: [
                        {
                            $ifNull: [
                                '$$variant.discountPrice',
                                null,
                            ],
                        },
                        null,
                    ],
                },
                {
                    $gte: [
                        '$$variant.discountPrice',
                        '$$variant.price',
                    ],
                },
            ],
        });
    }

    /* ------------------------------------------------------------------------ */
    /* Price                                                                    */
    /* ------------------------------------------------------------------------ */

    if (query.minPrice !== undefined) {
        conditions.push({
            $gte: [
                filteredVariantEffectivePriceExpression,
                query.minPrice,
            ],
        });
    }

    if (query.maxPrice !== undefined) {
        conditions.push({
            $lte: [
                filteredVariantEffectivePriceExpression,
                query.maxPrice,
            ],
        });
    }

    /* ------------------------------------------------------------------------ */
    /* Attributes                                                               */
    /* ------------------------------------------------------------------------ */

    if (
        query.attribute &&
        Object.keys(query.attribute).length > 0
    ) {
        const requestedAttributes =
            Object.entries(query.attribute);

        /*
         * Backward compatibility:
         *
         * Existing implementation allowed:
         *
         * product.attributes
         *        OR
         * variant.attributes
         *
         * to satisfy the requested attributes.
         *
         * Product-level attributes are checked against the
         * root product document while variant attributes are
         * checked against the current $$variant.
         */
        conditions.push({
            $or: [
                buildAttributeMatchExpression(
                    '$attributes',
                    requestedAttributes,
                ),
                buildAttributeMatchExpression(
                    '$$variant.attributes',
                    requestedAttributes,
                ),
            ],
        });
    }

    return {
        $and: conditions,
    };
};

/* -------------------------------------------------------------------------- */
/* Catalog products                                                           */
/* -------------------------------------------------------------------------- */

export const getCatalogProducts = async (
    query: CatalogQuery,
    options?: {
        featuredOnly?: boolean;
    },
): Promise<CatalogResult> => {
    const resolvedQuery =
        await resolveCatalogQuery(query, options);

    const page = Math.max(
        DEFAULT_PAGE,
        resolvedQuery.page,
    );

    const limit = Math.min(
        MAX_LIMIT,
        Math.max(
            1,
            resolvedQuery.limit,
        ),
    );

    const skip =
        (page - 1) * limit;

    const variantCondition =
        buildVariantCondition(
            resolvedQuery,
        );

    const pipeline: PipelineStage[] = [
        /* ---------------------------------------------------------------------- */
        /* Product filtering                                                      */
        /* ---------------------------------------------------------------------- */

        buildProductMatchStage(
            resolvedQuery,
        ),

        /* ---------------------------------------------------------------------- */
        /* Featured products                                                      */
        /* ---------------------------------------------------------------------- */

        ...(resolvedQuery.featuredOnly
            ? [
                {
                    $match: {
                        isFeatured: true,
                    },
                },
            ]
            : []),

        /* ---------------------------------------------------------------------- */
        /* Active variants                                                        */
        /* ---------------------------------------------------------------------- */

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

                    /* ---------------------------------------------------------- */
                    /* Effective price                                             */
                    /* ---------------------------------------------------------- */

                    {
                        $addFields: {
                            effectivePrice:
                                variantEffectivePriceExpression,
                        },
                    },

                    /* ---------------------------------------------------------- */
                    /* Hide admin-only buying price                                */
                    /* ---------------------------------------------------------- */

                    {
                        $project: {
                            buyingPrice: 0,
                        },
                    },
                ],

                as: 'variants',
            },
        },

        /* ---------------------------------------------------------------------- */
        /* Keep only matching variants                                            */
        /* ---------------------------------------------------------------------- */

        {
            $set: {
                matchingVariants: {
                    $filter: {
                        input: '$variants',

                        as: 'variant',

                        cond: variantCondition,
                    },
                },
            },
        },

        /* ---------------------------------------------------------------------- */
        /* Product must have at least one matching variant                        */
        /* ---------------------------------------------------------------------- */

        {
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
        },

        /* ---------------------------------------------------------------------- */
        /* Representative variant                                                 */
        /* ---------------------------------------------------------------------- */

        {
            $set: {
                representativeVariant: {
                    $arrayElemAt: [
                        {
                            $sortArray: {
                                input:
                                    '$matchingVariants',

                                sortBy: {
                                    effectivePrice: 1,
                                    createdAt: 1,
                                    _id: 1,
                                },
                            },
                        },
                        0,
                    ],
                },
            },
        },

        /* ---------------------------------------------------------------------- */
        /* Representative price                                                   */
        /* ---------------------------------------------------------------------- */

        {
            $set: {
                representativePrice:
                    '$representativeVariant.effectivePrice',
            },
        },

        /* ---------------------------------------------------------------------- */
        /* Remove aggregation-only fields                                         */
        /* ---------------------------------------------------------------------- */

        {
            $unset: [
                'variants',
                'matchingVariants',
            ],
        },

        /* ---------------------------------------------------------------------- */
        /* Brand                                                                  */
        /* ---------------------------------------------------------------------- */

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

        /* ---------------------------------------------------------------------- */
        /* Categories                                                             */
        /* ---------------------------------------------------------------------- */

        {
            $lookup: {
                from: 'categories',

                localField: 'categories',
                foreignField: '_id',

                as: 'categories',
            },
        },

        /* ---------------------------------------------------------------------- */
        /* Ranking                                                                */
        /* ---------------------------------------------------------------------- */

        ...buildRankingStages(
            resolvedQuery,
        ),
        /* ---------------------------------------------------------------------- */
        /* Remove internal ranking fields                                         */
        /* ---------------------------------------------------------------------- */

       {
    $unset: [
        'searchRelevanceScore',
        'totalSoldCount',
    ],
},


        /* ---------------------------------------------------------------------- */
        /* Pagination + total                                                     */
        /* ---------------------------------------------------------------------- */

        {
            $facet: {
                metadata: [
                    {
                        $count: 'total',
                    },
                ],

                products: [
                    {
                        $skip: skip,
                    },

                    {
                        $limit: limit,
                    },
                ],
            },
        },
    ];
    const [result] =
        await Product.aggregate<CatalogAggregationResult>(
            pipeline,
        );

    const total =
        result?.metadata?.[0]?.total ?? 0;

    const paginatedProducts =
        result?.products ?? [];

    const appearanceMap =
        await getActiveAppearanceMap(
            'product',
            paginatedProducts.map(
                (product) => product._id,
            ),
        );

    const productsWithAppearance =
        paginatedProducts.map((product) => ({
            ...product,
            appearance:
                appearanceMap.get(
                    product._id.toString(),
                ) ?? null,
        }));

    const totalPages =
        Math.ceil(total / limit);

    return {
        products: productsWithAppearance,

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