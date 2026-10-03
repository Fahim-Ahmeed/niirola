
import type { Product } from "@/features/products/types/product.types";

export type ProductCampaignBadgeMap = Record<string, string>;

interface CampaignBanner {
    title?: string;

    linkType?:
    | "product"
    | "products"
    | "bundle"
    | "bundles"
    | "category"
    | "categories"
    | "brand"
    | "brands"
    | "custom"
    | null;

    product?: {
        _id: string;
    } | null;

    products?: Array<{
        _id: string;
    }>;

    category?: {
        _id: string;
    } | null;

    categories?: Array<{
        _id: string;
    }>;

    brand?: {
        _id: string;
    } | null;

    brands?: Array<{
        _id: string;
    }>;
}

function addBadge(
    map: ProductCampaignBadgeMap,
    productId: string,
    label: string,
) {
    if (!productId || !label.trim()) {
        return;
    }

    /*
     * First matching campaign wins.
     *
     * Banner API already returns banners sorted by sortOrder,
     * so the first matching banner becomes the product badge.
     */
    if (!map[productId]) {
        map[productId] = label.trim();
    }
}

/**
 * Builds a productId -> campaign label map from banners.
 *
 * Supported banner targeting:
 * - product
 * - products
 * - category
 * - categories
 * - brand
 * - brands
 *
 * The banner title is used as the contextual badge label.
 */
export function buildProductCampaignBadgeMap(
    products: Product[],
    banners: CampaignBanner[],
): ProductCampaignBadgeMap {
    const badgeMap: ProductCampaignBadgeMap = {};

    if (products.length === 0 || banners.length === 0) {
        return badgeMap;
    }

    for (const banner of banners) {
        const label = banner.title?.trim();

        if (!label) {
            continue;
        }

        switch (banner.linkType) {
            case "product": {
                const productId = banner.product?._id;

                if (productId) {
                    addBadge(
                        badgeMap,
                        productId,
                        label,
                    );
                }

                break;
            }

            case "products": {
                for (const product of banner.products ?? []) {
                    addBadge(
                        badgeMap,
                        product._id,
                        label,
                    );
                }

                break;
            }

            case "category": {
                const categoryId = banner.category?._id;

                if (!categoryId) {
                    break;
                }

                for (const product of products) {
                    const matchesCategory =
                        product.categories?.some(
                            (category) =>
                                category._id === categoryId,
                        );

                    if (matchesCategory) {
                        addBadge(
                            badgeMap,
                            product._id,
                            label,
                        );
                    }
                }

                break;
            }

            case "categories": {
                const categoryIds = new Set(
                    (banner.categories ?? []).map(
                        (category) => category._id,
                    ),
                );

                if (categoryIds.size === 0) {
                    break;
                }

                for (const product of products) {
                    const matchesCategory =
                        product.categories?.some(
                            (category) =>
                                categoryIds.has(category._id),
                        );

                    if (matchesCategory) {
                        addBadge(
                            badgeMap,
                            product._id,
                            label,
                        );
                    }
                }

                break;
            }

            case "brand": {
                const brandId = banner.brand?._id;

                if (!brandId) {
                    break;
                }

                for (const product of products) {
                    if (product.brand?._id === brandId) {
                        addBadge(
                            badgeMap,
                            product._id,
                            label,
                        );
                    }
                }

                break;
            }

            case "brands": {
                const brandIds = new Set(
                    (banner.brands ?? []).map(
                        (brand) => brand._id,
                    ),
                );

                if (brandIds.size === 0) {
                    break;
                }

                for (const product of products) {
                    if (
                        product.brand?._id &&
                        brandIds.has(product.brand._id)
                    ) {
                        addBadge(
                            badgeMap,
                            product._id,
                            label,
                        );
                    }
                }

                break;
            }

            default:
                /*
                 * bundle, bundles, custom, or missing linkType
                 * do not directly target products.
                 */
                break;
        }
    }

    return badgeMap;
}
