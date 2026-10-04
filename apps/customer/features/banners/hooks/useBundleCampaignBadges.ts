
"use client";

import { useMemo } from "react";

import { useGetBannersQuery } from "../api/bannerApi";
import { buildBundleCampaignBadgeMap } from "../utils/bundleCampaignBadge";

import type { Bundle } from "@/features/bundles/types/bundle.types";

export default function useBundleCampaignBadges(
  bundles: Bundle[],
) {
  const { data } = useGetBannersQuery();

  const campaignBadges = useMemo(() => {
    const banners = data?.data ?? [];

    return buildBundleCampaignBadgeMap(
      bundles,
      banners,
    );
  }, [bundles, data?.data]);

  return campaignBadges;
}

