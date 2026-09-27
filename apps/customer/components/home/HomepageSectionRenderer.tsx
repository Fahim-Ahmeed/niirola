"use client";

import BannerSection from "@/features/banners/components/BannerSection";
import FeaturedCategoriesContainer from "@/features/home/components/FeaturedCategoriesContainer";
import FeaturedProducts from "@/features/home/components/FeaturedProducts";
import { useStorefrontSettings } from "@/providers/StorefrontSettingsProvider";

export default function HomepageSectionRenderer() {
  const { homepage } = useStorefrontSettings();

  if (!homepage.isEnabled) {
    return null;
  }

  const visibleSections = [...homepage.sections]
    .filter((section) => section.isVisible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <>
      {visibleSections.map((section) => {
        switch (section.key) {
          case "hero":
            return <BannerSection key={section.key} placement="homepage_hero" />;

          case "categories":
            return <FeaturedCategoriesContainer key={section.key} />;

          case "featured_products":
            return <FeaturedProducts key={section.key} />;

          case "promo_banner":
            return <BannerSection key={section.key} placement="homepage_secondary" />;

          case "best_sellers":
            return null;

          case "brands":
            return null;

          case "bundles":
            return null;

          case "new_arrivals":
            return null;

          case "newsletter":
            return null;

          default:
            return null;
        }
      })}
    </>
  );
}
