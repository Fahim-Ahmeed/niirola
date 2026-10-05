import type { PipelineStage } from 'mongoose';

import type { ResolvedCatalogQuery } from './discovery.types';
import { escapeRegExp } from './filter.service';

/*
 * --------------------------------------------------------------------------
 * Search relevance
 * --------------------------------------------------------------------------
 *
 * Search ranking is only applied when a search query exists.
 *
 * Priority:
 * - name              = 100
 * - slug              = 70
 * - shortDescription  = 40
 * - description       = 20
 * - searchBoost       = value × 10
 *
 * searchBoost is intentionally weighted so that it influences ranking
 * without completely overriding actual search relevance.
 */

const buildSearchRelevanceStages = (
    query: ResolvedCatalogQuery,
): PipelineStage[] => {
    const search = query.search?.trim();

    if (!search) {
        return [];
    }

    const searchRegex = escapeRegExp(search);

    return [
        {
            $set: {
                searchRelevanceScore: {
                    $add: [
                        {
                            $cond: [
                                {
                                    $regexMatch: {
                                        input: {
                                            $ifNull: [
                                                '$name',
                                                '',
                                            ],
                                        },
                                        regex: searchRegex,
                                        options: 'i',
                                    },
                                },
                                100,
                                0,
                            ],
                        },

                        {
                            $cond: [
                                {
                                    $regexMatch: {
                                        input: {
                                            $ifNull: [
                                                '$slug',
                                                '',
                                            ],
                                        },
                                        regex: searchRegex,
                                        options: 'i',
                                    },
                                },
                                70,
                                0,
                            ],
                        },

                        {
                            $cond: [
                                {
                                    $regexMatch: {
                                        input: {
                                            $ifNull: [
                                                '$shortDescription',
                                                '',
                                            ],
                                        },
                                        regex: searchRegex,
                                        options: 'i',
                                    },
                                },
                                40,
                                0,
                            ],
                        },

                        {
                            $cond: [
                                {
                                    $regexMatch: {
                                        input: {
                                            $ifNull: [
                                                '$description',
                                                '',
                                            ],
                                        },
                                        regex: searchRegex,
                                        options: 'i',
                                    },
                                },
                                20,
                                0,
                            ],
                        },

                        {
                            $multiply: [
                                {
                                    $ifNull: [
                                        '$searchBoost',
                                        0,
                                    ],
                                },
                                10,
                            ],
                        },
                    ],
                },
            },
        },
    ];
};

/*
 * --------------------------------------------------------------------------
 * Ranking
 * --------------------------------------------------------------------------
 */

export const buildRankingStages = (
    query: ResolvedCatalogQuery,
): PipelineStage[] => {
    const hasSearch =
        Boolean(query.search?.trim());

    /*
     * ----------------------------------------------------------
     * Explicit price ascending
     * ----------------------------------------------------------
     */

    if (query.sort === 'price_asc') {
        return [
            ...buildSearchRelevanceStages(query),

            {
                $sort: {
                    representativePrice: 1,
                    createdAt: -1,
                    _id: 1,
                },
            },
        ];
    }

    /*
     * ----------------------------------------------------------
     * Explicit price descending
     * ----------------------------------------------------------
     */

    if (query.sort === 'price_desc') {
        return [
            ...buildSearchRelevanceStages(query),

            {
                $sort: {
                    representativePrice: -1,
                    createdAt: -1,
                    _id: 1,
                },
            },
        ];
    }

    /*
     * ----------------------------------------------------------
     * Rating
     * ----------------------------------------------------------
     */

    if (query.sort === 'rating') {
        return [
            ...buildSearchRelevanceStages(query),

            {
                $sort: {
                    'rating.average': -1,
                    'rating.count': -1,
                    createdAt: -1,
                    _id: 1,
                },
            },
        ];
    }

    /*
     * ----------------------------------------------------------
     * Best selling
     * ----------------------------------------------------------
     */

   if (query.sort === 'best_selling') {
    return [
        ...buildSearchRelevanceStages(query),

        {
            $set: {
                totalSoldCount: {
                    $add: [
                        {
                            $ifNull: [
                                '$initialSoldCount',
                                0,
                            ],
                        },
                        {
                            $ifNull: [
                                '$soldCount',
                                0,
                            ],
                        },
                    ],
                },
            },
        },

        {
            $sort: {
                totalSoldCount: -1,
                createdAt: -1,
                _id: 1,
            },
        },
    ];
}

    /*
     * ----------------------------------------------------------
     * Featured
     *
     * With search:
     *   relevance → featured → priority → newest
     *
     * Without search:
     *   featured → priority → newest
     * ----------------------------------------------------------
     */

    if (query.sort === 'featured') {
        if (hasSearch) {
            return [
                ...buildSearchRelevanceStages(query),

                {
                    $sort: {
                        searchRelevanceScore: -1,
                        isFeatured: -1,
                        priority: -1,
                        createdAt: -1,
                        _id: 1,
                    },
                },
            ];
        }

        return [
            {
                $sort: {
                    isFeatured: -1,
                    priority: -1,
                    createdAt: -1,
                    _id: 1,
                },
            },
        ];
    }

    /*
     * ----------------------------------------------------------
     * Newest
     *
     * With search:
     *   relevance → newest
     *
     * Without search:
     *   newest
     * ----------------------------------------------------------
     */

    if (query.sort === 'newest') {
        if (hasSearch) {
            return [
                ...buildSearchRelevanceStages(query),

                {
                    $sort: {
                        searchRelevanceScore: -1,
                        createdAt: -1,
                        _id: 1,
                    },
                },
            ];
        }

        return [
            {
                $sort: {
                    createdAt: -1,
                    _id: 1,
                },
            },
        ];
    }

    /*
     * ----------------------------------------------------------
     * Defensive fallback
     *
     * ResolvedCatalogQuery currently guarantees a valid sort,
     * but keeping this fallback makes the service resilient if
     * the type/query changes later.
     * ----------------------------------------------------------
     */

    if (hasSearch) {
        return [
            ...buildSearchRelevanceStages(query),

            {
                $sort: {
                    searchRelevanceScore: -1,
                    createdAt: -1,
                    _id: 1,
                },
            },
        ];
    }

    return [
        {
            $sort: {
                createdAt: -1,
                _id: 1,
            },
        },
    ];
};