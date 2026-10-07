
import type { Types } from 'mongoose';

import type { GetProductsQuery } from '../../../validators/product.validators';

/* -------------------------------------------------------------------------- */
/* Catalog query                                                               */
/* -------------------------------------------------------------------------- */

export type CatalogQuery = GetProductsQuery;

/* -------------------------------------------------------------------------- */
/* Resolved catalog query                                                      */
/* -------------------------------------------------------------------------- */

export interface ResolvedCatalogQuery {
    search?: string;

    categoryIds?: Types.ObjectId[];
    brandIds?: Types.ObjectId[];
ids?: Types.ObjectId[];
    minPrice?: number;
    maxPrice?: number;

    minRating?: number;

    inStock?: boolean;
    discount?: boolean;

    condition?: 'new' | 'box_packed';

    attribute?: Record<string, string>;
 /**
     * Internal catalog constraint.
     *
     * This is NOT exposed as a public query parameter.
     * It is used by dedicated catalog endpoints such as
     * /products/featured.
     */
    featuredOnly?: boolean;
    sort:
    | 'featured'
    | 'newest'
    | 'price_asc'
    | 'price_desc'
    | 'rating'
    | 'best_selling';

    page: number;
    limit: number;
}

/* -------------------------------------------------------------------------- */
/* Catalog pagination                                                          */
/* -------------------------------------------------------------------------- */

export interface CatalogPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

/* -------------------------------------------------------------------------- */
/* Catalog result                                                              */
/* -------------------------------------------------------------------------- */

export interface CatalogResult {
    products: Record<string, unknown>[];
    pagination: CatalogPagination;
}
export interface RelatedProductsOptions {
    limit?: number;
}

export interface RelatedProductResult {
    products: Record<string, unknown>[];
}