
"use client";

import { useMemo } from "react";

import { useGetBannersQuery } from "../api/bannerApi";
import { buildProductCampaignBadgeMap } from "../utils/productCampaignBadge";

import type { Product } from "@/features/products/types/product.types";

export default function useProductCampaignBadges(


  
  products: Product[],
) {
  const { data } = useGetBannersQuery();

  const campaignBadges = useMemo(() => {
    const banners = data?.data ?? [];

    return buildProductCampaignBadgeMap(
      products,
      banners,
    );
  }, [products, data?.data]);

  return campaignBadges;
}

