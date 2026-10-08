import type { Product } from "@/features/products/types/product.types";
import type { CustomerBanner } from "../types/banner.types";

export type ProductCampaignBadgeMap = Record<string, string>;

function isBannerCurrentlyActive(
  banner: CustomerBanner,
  now: number,
) {
  if (!banner.isActive) {
    return false;
  }

  const startAt = banner.startAt
    ? new Date(banner.startAt).getTime()
    : null;

  const endAt = banner.endAt
    ? new Date(banner.endAt).getTime()
    : null;

  if (startAt !== null && Number.isNaN(startAt)) {
    return false;
  }

  if (endAt !== null && Number.isNaN(endAt)) {
    return false;
  }

  if (startAt !== null && startAt > now) {
    return false;
  }

  if (endAt !== null && endAt < now) {
    return false;
  }

  return true;
}

function getBannerActivityTime(
  banner: CustomerBanner,
) {
  const updatedAt = new Date(banner.updatedAt).getTime();

  if (!Number.isNaN(updatedAt)) {
    return updatedAt;
  }

  const createdAt = new Date(banner.createdAt).getTime();

  if (!Number.isNaN(createdAt)) {
    return createdAt;
  }

  return 0;
}

function isProductInBundle(
  productId: string,
  banner: CustomerBanner,
) {
  return (banner.bundles ?? []).some((bundle) =>
    bundle.items?.some(
      (item) =>
        item.productVariant?.product?._id === productId,
    ),
  );
}

function matchesProduct(
  product: Product,
  banner: CustomerBanner,
) {
  switch (banner.linkType) {
    case "product":
      return banner.product?._id === product._id;

    case "products":
      return Boolean(
        banner.products?.some(
          (bannerProduct) =>
            bannerProduct._id === product._id,
        ),
      );

    case "category":
      return Boolean(
        banner.category?._id &&
          product.categories?.some(
            (category) =>
              category._id === banner.category?._id,
          ),
      );

    case "categories": {
      const categoryIds = new Set(
        (banner.categories ?? []).map(
          (category) => category._id,
        ),
      );

      if (categoryIds.size === 0) {
        return false;
      }

      return Boolean(
        product.categories?.some(
          (category) =>
            categoryIds.has(category._id),
        ),
      );
    }

    case "brand":
      return banner.brand?._id === product.brand?._id;

    case "brands": {
      const brandIds = new Set(
        (banner.brands ?? []).map(
          (brand) => brand._id,
        ),
      );

      return Boolean(
        product.brand?._id &&
          brandIds.has(product.brand._id),
      );
    }

    case "bundle":
    case "bundles":
      return isProductInBundle(
        product._id,
        banner,
      );

    default:
      return false;
  }
}

function getCampaignBadge(
  product: Product,
  banner: CustomerBanner,
) {
  const isBundleCampaign =
    banner.linkType === "bundle" ||
    banner.linkType === "bundles";

  if (isBundleCampaign) {
    const brandName = product.brand?.name?.trim();

    return brandName
      ? `${brandName} • Combo`
      : "Combo";
  }

  return banner.title?.trim() ?? "";
}

/**
 * Builds a productId -> campaign badge map.
 *
 * Rules:
 * - Only currently active banners are considered.
 * - If a product matches multiple banners, the latest
 *   activity wins.
 * - updatedAt is treated as the latest activity timestamp.
 * - createdAt is used as a fallback.
 * - Bundle campaigns display "<Brand> • Combo".
 * - Non-bundle campaigns display the banner title.
 */
export function buildProductCampaignBadgeMap(
  products: Product[],
  banners: CustomerBanner[],
): ProductCampaignBadgeMap {
  const badgeMap: ProductCampaignBadgeMap = {};

  if (
    products.length === 0 ||
    banners.length === 0
  ) {
    return badgeMap;
  }

  const now = Date.now();

  const activeBanners = banners
    .filter((banner) =>
      isBannerCurrentlyActive(
        banner,
        now,
      ),
    )
    .map((banner, index) => ({
      banner,
      index,
      activityTime:
        getBannerActivityTime(banner),
    }))
    .sort((a, b) => {
      if (b.activityTime !== a.activityTime) {
        return b.activityTime - a.activityTime;
      }

      /*
       * Deterministic fallback when two banners have
       * the same activity timestamp.
       *
       * Later item in the API response wins.
       */
      return b.index - a.index;
    });

  for (const product of products) {
    for (const {
      banner,
    } of activeBanners) {
      if (!matchesProduct(product, banner)) {
        continue;
      }

      const label = getCampaignBadge(
        product,
        banner,
      );

      if (!label) {
        continue;
      }

      badgeMap[product._id] = label;

      /*
       * Banners are already sorted newest-first,
       * so the first matching banner is the winner.
       */
      break;
    }
  }

  return badgeMap;
}