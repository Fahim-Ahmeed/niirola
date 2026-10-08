"use client";

import type { CustomerBanner } from "../../types/banner.types";

import BannerContent from "../shared/BannerContent";
import BannerImage from "../shared/BannerImage";
import BannerLink from "../shared/BannerLink";

interface SecondaryBannerProps {
  banners: CustomerBanner[];
}

export default function SecondaryBanner({ banners }: SecondaryBannerProps) {
  if (banners.length === 0) {
    return null;
  }

  return (
    <section aria-label="Promotional banners" className="w-full">
      <div
        className="
          mx-auto
          w-full
          max-w-7xl
          px-4
          sm:px-6
          lg:px-8
        "
      >
        <div
          className={[
            "grid gap-4",
            banners.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2",
          ].join(" ")}
        >
          {banners.map((banner) => (
            <div
              key={banner._id}
              className="
                relative
                w-full
                overflow-hidden
                rounded-2xl
              "
            >
              {/* Image + dynamic overlay appearance */}
              <BannerImage
                banner={banner}
                sizes="
                  (max-width: 768px) 100vw,
                  50vw
                "
              />

              {/* Content + dynamic text/button appearance */}
              <BannerContent
                banner={banner}
                maxWidth="
                  max-w-[78%]
                  sm:max-w-lg
                  lg:max-w-xl
                "
                buttonSize="
                  px-4
                  py-2
                  sm:px-5
                  sm:py-2.5
                "
              />

              {/* Full banner navigation */}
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
