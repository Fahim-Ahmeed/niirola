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
        const key = `${section.key}-${section.sortOrder}`;

        switch (section.key) {
          case "hero":
            return <BannerSection key={key} placement="homepage_hero" />;

          case "promo_banner":
            return <BannerSection key={key} placement="homepage_secondary" />;

          case "categories":
            return <FeaturedCategoriesContainer key={key} section={section} />;

          case "featured_products":
            return <FeaturedProducts key={key} section={section} />;

          case "best_sellers":
            return <BestSellingProducts key={key} section={section} />;

          case "brands":
            return <FeaturedBrands key={key} section={section} />;

          case "bundles":
            return <FeaturedBundles key={key} section={section} />;

          case "new_arrivals":
            return <NewArrivals key={key} section={section} />;

          case "newsletter":
            return <NewsletterSection key={key} section={section} />;

          default:
            return null;
        }
      })}
    </>
  );
}
