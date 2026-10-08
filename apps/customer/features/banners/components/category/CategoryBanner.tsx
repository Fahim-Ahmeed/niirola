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
      <div
        className="
          mx-auto
          w-full
          max-w-7xl
          sm:px-6
          lg:px-8
        "
      >
        <div className="space-y-4">
          {banners.map((banner) => (
            <div
              key={banner._id}
              className="
                relative
                w-full
                overflow-hidden
                rounded-none
                sm:rounded-2xl
              "
            >
              {/* Image + dynamic overlay appearance */}
              <BannerImage
                banner={banner}
                sizes="
                  (max-width: 640px) 100vw,
                  (max-width: 1280px) 100vw,
                  1280px
                "
              />

              {/* Content + dynamic appearance */}
              <BannerContent
                banner={banner}
                maxWidth="
                  max-w-[78%]
                  sm:max-w-xl
                  lg:max-w-2xl
                "
                buttonSize="
                  px-4
                  py-2
                  sm:px-5
                  sm:py-2.5
                "
              />

              {/* Banner navigation */}
              {banner.linkType && (
                <BannerLink
                  banner={banner}
                  className="
                    absolute
                    inset-0
                    z-10
                  "
                >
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
