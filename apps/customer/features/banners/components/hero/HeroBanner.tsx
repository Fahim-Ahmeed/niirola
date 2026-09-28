"use client";

import { useEffect, useState } from "react";

import type { CustomerBanner } from "../../types/banner.types";

import BannerContent from "../shared/BannerContent";
import BannerImage from "../shared/BannerImage";
import BannerLink from "../shared/BannerLink";

interface HeroBannerProps {
  banners: CustomerBanner[];
}

export default function HeroBanner({ banners }: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const currentIndex = banners.length > 0 ? Math.min(activeIndex, banners.length - 1) : 0;
  const hasMultipleBanners = banners.length > 1;

  useEffect(() => {
    if (!hasMultipleBanners) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((currentIndex) =>
        currentIndex === banners.length - 1 ? 0 : currentIndex + 1
      );
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, [banners.length, hasMultipleBanners]);

  if (banners.length === 0) {
    return null;
  }

  return (
    <section aria-label="Hero promotions" className="w-full">
      <div className="relative w-full overflow-hidden">
        {banners.map((banner, index) => {
          const isActive = index === currentIndex;
          return (
            <div
              key={banner._id}
              className={`
                ${isActive ? "relative" : "absolute inset-0"}
                w-full
                transition-opacity
                duration-500
                ${isActive ? "opacity-100" : "pointer-events-none opacity-0"}
              `}
              aria-hidden={!isActive}
            >
              <div className="relative aspect-[16/7] w-full overflow-hidden sm:aspect-[16/6] lg:aspect-[16/5]">
                <BannerImage banner={banner} sizes="100vw" />

                <BannerContent
                  banner={banner}
                  maxWidth="max-w-2xl"
                  titleSize="text-2xl sm:text-4xl lg:text-5xl"
                  buttonSize="px-5 py-2.5 sm:px-6 sm:py-3"
                />

                {banner.linkType && (
                  <BannerLink banner={banner} className="absolute inset-0 z-10">
                    <span className="sr-only">View {banner.title || "banner"}</span>
                  </BannerLink>
                )}
              </div>
            </div>
          );
        })}

        {hasMultipleBanners && (
          <div
            className="
              absolute
              bottom-4
              left-1/2
              z-20
              flex
              -translate-x-1/2
              items-center
              gap-2
            "
            aria-label="Hero banner navigation"
          >
            {banners.map((banner, index) => (
              <button
                key={banner._id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to hero banner ${index + 1}`}
                aria-current={index === currentIndex}
                className={`
                  h-2.5
                  rounded-full
                  transition-all
                  duration-200
${index === currentIndex ? "w-7 bg-white" : "w-2.5 bg-white/60 hover:bg-white/80"}                `}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
