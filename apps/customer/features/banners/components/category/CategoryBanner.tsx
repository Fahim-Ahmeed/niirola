"use client";

import type { CustomerBanner } from "../../types/banner.types";

import BannerContent from "../shared/BannerContent";
import BannerImage from "../shared/BannerImage";
import BannerLink from "../shared/BannerLink";

interface CategoryBannerProps {
  banners: CustomerBanner[];
}

export default function CategoryBanner({ banners }: CategoryBannerProps) {
  if (banners.length === 0) {
    return null;
  }

  return (
    <section aria-label="Category promotions" className="w-full">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-4">
          {banners.map((banner) => (
            <div
              key={banner._id}
              className="
                relative
                aspect-[16/6]
                w-full
                overflow-hidden
                rounded-2xl
                sm:aspect-[16/4.5]
              "
            >
              {/* Image + dynamic overlay appearance */}
              <BannerImage banner={banner} sizes="(max-width: 640px) 100vw, 1200px" />

              {/* Content + dynamic appearance */}
              <BannerContent
                banner={banner}
                maxWidth="max-w-xl"
                titleSize="text-xl sm:text-2xl lg:text-3xl"
                buttonSize="px-4 py-2 sm:px-5 sm:py-2.5"
              />

              {/* Banner navigation */}
              {banner.linkType && (
                <BannerLink banner={banner} className="absolute inset-0 z-10">
                  <span className="sr-only">View {banner.title || "banner"}</span>
                </BannerLink>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
