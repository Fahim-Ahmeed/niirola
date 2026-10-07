
import type { PipelineStage } from 'mongoose';

import type { ResolvedCatalogQuery } from './discovery.types';

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

export const escapeRegExp = (value: string): string =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* -------------------------------------------------------------------------- */
/* Product-level match                                                         */
/* -------------------------------------------------------------------------- */

export const buildProductMatchStage = (
    query: ResolvedCatalogQuery,
): PipelineStage.Match => {
    const match: Record<string, unknown> = {
        status: 'active',
    };

    if (query.categoryIds?.length) {
        match.categories = {
            $in: query.categoryIds,
        };
    }
if (query.ids?.length) {
    match._id = {
        $in: query.ids,
    };
}
    if (query.brandIds?.length) {
        match.brand = {
            $in: query.brandIds,
        };
    }

    if (query.condition) {
        match.condition = query.condition;
    }

    if (query.minRating !== undefined) {
        match['rating.average'] = {
            $gte: query.minRating,
        };
    }

    if (query.search?.trim()) {
        const regex = new RegExp(
            escapeRegExp(query.search.trim()),
            'i',
        );

        match.$or = [
            { name: regex },
            { slug: regex },
            { shortDescription: regex },
            { description: regex },
        ];
    }

    return {
        $match: match,
    };
};

/* -------------------------------------------------------------------------- */
/* Variant effective price                                                     */
/* -------------------------------------------------------------------------- */

export const effectivePriceExpression = {
    $cond: [
        {
            $and: [
                {
                    $ne: [
                        {
                            $ifNull: ['$discountPrice', null],
                        },
                        null,
                    ],
                },
                {
                    $lt: ['$discountPrice', '$price'],
                },
            ],
        },
        '$discountPrice',
        '$price',
    ],
};

/* -------------------------------------------------------------------------- */
/* Variant filter expression                                                   */
/* -------------------------------------------------------------------------- */

export const buildVariantFilterExpression = (
    query: ResolvedCatalogQuery,
): Record<string, unknown> => {
    const conditions: Record<string, unknown>[] = [
        {
            $eq: ['$$variant.isActive', true],
        },
    ];

    /* ------------------------------------------------------------------------ */
    /* Stock                                                                     */
    /* ------------------------------------------------------------------------ */

    if (query.inStock !== undefined) {
        conditions.push(
            query.inStock
                ? {
                    $gt: ['$$variant.stockQuantity', 0],
                }
                : {
                    $eq: ['$$variant.stockQuantity', 0],
                },
        );
    }

    /* ------------------------------------------------------------------------ */
    /* Discount                                                                  */
    /* ------------------------------------------------------------------------ */

    if (query.discount !== undefined) {
        const isDiscounted = {
            $and: [
                {
                    $ne: [
                        {
                            $ifNull: ['$$variant.discountPrice', null],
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

        conditions.push(
            query.discount
                ? isDiscounted
                : {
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
                },
        );
    }

    /* ------------------------------------------------------------------------ */
    /* Price                                                                     */
    /* ------------------------------------------------------------------------ */

    if (query.minPrice !== undefined) {
        conditions.push({
            $gte: [
                '$$variant.effectivePrice',
                query.minPrice,
            ],
        });
    }

    if (query.maxPrice !== undefined) {
        conditions.push({
            $lte: [
                '$$variant.effectivePrice',
                query.maxPrice,
            ],
        });
    }

    /* ------------------------------------------------------------------------ */
    /* Attributes                                                                */
    /* ------------------------------------------------------------------------ */

    if (
        query.attribute &&
        Object.keys(query.attribute).length > 0
    ) {
        const requestedAttributes = Object.entries(
            query.attribute,
        );

        conditions.push({
            $allElementsTrue: {
                $map: {
                    input: requestedAttributes,
                    as: 'requestedAttribute',
                    in: {
                        $in: [
                            {
                                k: '$$requestedAttribute.0',
                                v: '$$requestedAttribute.1',
                            },
                            {
                                $objectToArray: '$$variant.attributes',
                            },
                        ],
                    },
                },
            },
        });
    }

    return {
        $and: conditions,
    };
};
