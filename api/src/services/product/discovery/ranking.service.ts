
import type { PipelineStage } from 'mongoose';

import type { ResolvedCatalogQuery } from './discovery.types';

/* -------------------------------------------------------------------------- */
/* Catalog sorting                                                             */
/* -------------------------------------------------------------------------- */

export const buildRankingStages = (
    query: ResolvedCatalogQuery,
): PipelineStage[] => {
    switch (query.sort) {
        case 'price_asc':
            return [
                {
                    $sort: {
                        representativePrice: 1,
                        createdAt: -1,
                        _id: 1,
                    },
                },
            ];

        case 'price_desc':
            return [
                {
                    $sort: {
                        representativePrice: -1,
                        createdAt: -1,
                        _id: 1,
                    },
                },
            ];

        case 'rating':
            return [
                {
                    $sort: {
                        'rating.average': -1,
                        'rating.count': -1,
                        createdAt: -1,
                        _id: 1,
                    },
                },
            ];

        case 'best_selling':
            return [
                {
                    $sort: {
                        initialSoldCount: -1,
                        createdAt: -1,
                        _id: 1,
                    },
                },
            ];

        case 'featured':
        case 'newest':
        default:
            return [
                {
                    $sort: {
                        createdAt: -1,
                        _id: 1,
                    },
                },
            ];
    }
};
