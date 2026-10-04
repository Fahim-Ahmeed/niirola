
import type { Bundle } from "@/features/bundles/types/bundle.types";
import type { CustomerBanner } from "../types/banner.types";

export type BundleCampaignBadgeMap = Record<string, string>;

function addBadge(
  map: BundleCampaignBadgeMap,
  bundleId: string,
  label: string,
) {
  if (!bundleId || !label.trim()) {
    return;
  }

  /*
   * First matching campaign wins.
   *
   * Banner API already returns banners sorted by sortOrder,
   * so the first matching banner becomes the bundle badge.
   */
  if (!map[bundleId]) {
    map[bundleId] = label.trim();
  }
}

export function buildBundleCampaignBadgeMap(
  bundles: Bundle[],
  banners: CustomerBanner[],
): BundleCampaignBadgeMap {
  const badgeMap: BundleCampaignBadgeMap = {};

  if (bundles.length === 0 || banners.length === 0) {
    return badgeMap;
  }

  for (const banner of banners) {
    const label = banner.title?.trim();

    if (!label) {
      continue;
    }

    switch (banner.linkType) {
      case "bundle": {
        const bundleId = banner.bundle?._id;

        if (bundleId) {
          addBadge(badgeMap, bundleId, label);
        }

        break;
      }

      case "bundles": {
        for (const bundle of banner.bundles ?? []) {
          addBadge(badgeMap, bundle._id, label);
        }

        break;
      }

      default:
        /*
         * Product/category/brand/custom campaigns
         * do not directly target bundles.
         */
        break;
    }
  }

  return badgeMap;
}
