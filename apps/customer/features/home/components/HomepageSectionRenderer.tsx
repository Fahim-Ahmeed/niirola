"use client";

import BannerSection from "@/features/banners/components/BannerSection";
import BestSellingProducts from "@/features/home/components/BestSellingProducts";
import FeaturedBrands from "@/features/home/components/FeaturedBrands";
import FeaturedBundles from "@/features/home/components/FeaturedBundles";
import FeaturedCategoriesContainer from "@/features/home/components/FeaturedCategoriesContainer";
import FeaturedProducts from "@/features/home/components/FeaturedProducts";
import NewArrivals from "@/features/home/components/NewArrivals";
import NewsletterSection from "@/features/home/components/NewsletterSection";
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
            return <BestSellingProducts key={section.key} />;

          case "brands":
            return <FeaturedBrands key={section.key} />;

          case "bundles":
            return <FeaturedBundles key={section.key} />;

          case "new_arrivals":
            return <NewArrivals key={section.key} />;

          case "newsletter":
            return <NewsletterSection key={section.key} />;

          default:
            return null;
        }
      })}
    </>
  );
}
