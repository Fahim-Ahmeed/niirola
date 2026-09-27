"use client";

import type { BannerPlacement, CustomerBanner } from "../types/banner.types";

import BannerSkeleton from "./shared/BannerSkeleton";
import BrandBanner from "./brand/BrandBanner";
import HeroBanner from "./hero/HeroBanner";
import SecondaryBanner from "./secondary/SecondaryBanner";
import ShopBanner from "./shop/ShopBanner";
import CategoryBanner from "./category/CategoryBanner";

interface BannerRendererProps {
  placement: BannerPlacement;
  banners: CustomerBanner[];
  isLoading?: boolean;
}

export default function BannerRenderer({
  placement,
  banners,
  isLoading = false,
}: BannerRendererProps) {
  if (isLoading) {
    return <BannerSkeleton placement={placement} />;
  }

  if (banners.length === 0) {
    return null;
  }

  switch (placement) {
    case "homepage_hero":
      return <HeroBanner banners={banners} />;

    case "homepage_secondary":
      return <SecondaryBanner banners={banners} />;

    case "shop":
      return <ShopBanner banners={banners} />;

    case "category":
      return <CategoryBanner banners={banners} />;
    case "brand":
      return <BrandBanner banners={banners} />;

    default:
      return null;
  }
}
