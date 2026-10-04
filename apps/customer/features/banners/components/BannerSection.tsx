"use client";

import type { BannerPlacement, CustomerBanner } from "../types/banner.types";

import { useGetBannersQuery } from "../api/bannerApi";

import BannerRenderer from "./BannerRenderer";

interface BannerSectionProps {
  placement: BannerPlacement;
  categorySlug?: string;
  brandSlug?: string;
}

export default function BannerSection({ placement, categorySlug, brandSlug }: BannerSectionProps) {
  const { data, isLoading, isError } = useGetBannersQuery(placement);

  const banners: CustomerBanner[] = data?.data ?? [];
  console.log("BannerSection data:", data);
  console.log("BannerSection banners:", banners);
  console.log("Banner count:", banners.length);
  const filteredBanners =
    placement === "category" && categorySlug
      ? banners.filter((banner) => banner.category?.slug === categorySlug)
      : placement === "brand" && brandSlug
        ? banners.filter((banner) => banner.brand?.slug === brandSlug)
        : banners;

  /*
   * Show skeleton only during the initial request.
   *
   * During background refetch, keep the existing banners visible
   * instead of replacing them with a loading skeleton.
   */
  if (isLoading) {
    return <BannerRenderer placement={placement} banners={[]} isLoading />;
  }

  /*
   * Backend already handles:
   * - active status
   * - start/end schedule
   * - sortOrder
   *
   * Frontend additionally handles:
   * - category-specific filtering
   * - brand-specific filtering
   */
  if (isError || filteredBanners.length === 0) {
    return null;
  }

  return <BannerRenderer placement={placement} banners={filteredBanners} />;
}
