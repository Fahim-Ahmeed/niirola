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
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = banners.length;

  const safeIndex = totalSlides > 0 ? Math.min(currentIndex, totalSlides - 1) : 0;

  const currentBanner = banners[safeIndex];

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) {
      return;
    }

    const interval = window.setInterval(() => {
      setCurrentIndex((previous) => (previous >= totalSlides - 1 ? 0 : previous + 1));
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, [isPaused, totalSlides]);

  if (!currentBanner) {
    return null;
  }

  const hasBannerLink = Boolean(currentBanner.linkType);

  return (
    <section aria-label="Featured banners" className="w-full">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="relative w-full overflow-hidden rounded-2xl"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Banner */}
          <div className="relative aspect-[4/5] w-full sm:aspect-[16/6]">
            <BannerImage
              banner={currentBanner}
              priority={safeIndex === 0}
              sizes="(max-width: 640px) 100vw, 1200px"
            />

            <BannerContent
              banner={currentBanner}
              maxWidth="max-w-xl"
              titleSize="text-2xl sm:text-4xl lg:text-5xl"
            />

            {/* Full banner link */}
            {hasBannerLink && (
              <BannerLink banner={currentBanner} className="absolute inset-0 z-10">
                <span className="sr-only">View {currentBanner.title || "banner"}</span>
              </BannerLink>
            )}
          </div>

          {/* Navigation arrows */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous banner"
                onClick={() => {
                  setCurrentIndex((previous) => (previous <= 0 ? totalSlides - 1 : previous - 1));
                }}
                className="absolute left-3 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[var(--color-text)] shadow-md backdrop-blur-sm transition hover:bg-white sm:left-5 sm:h-11 sm:w-11"
              >
                <span aria-hidden="true" className="text-xl leading-none">
                  ‹
                </span>
              </button>

              <button
                type="button"
                aria-label="Next banner"
                onClick={() => {
                  setCurrentIndex((previous) => (previous >= totalSlides - 1 ? 0 : previous + 1));
                }}
                className="absolute right-3 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[var(--color-text)] shadow-md backdrop-blur-sm transition hover:bg-white sm:right-5 sm:h-11 sm:w-11"
              >
                <span aria-hidden="true" className="text-xl leading-none">
                  ›
                </span>
              </button>
            </>
          )}

          {/* Dots */}
          {totalSlides > 1 && (
            <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
              {banners.map((banner, index) => (
                <button
                  key={banner._id}
                  type="button"
                  aria-label={`Go to banner ${index + 1}`}
                  aria-current={index === safeIndex ? "true" : undefined}
                  onClick={() => {
                    setCurrentIndex(index);
                  }}
                  className={[
                    "h-2 rounded-full transition-all duration-300",
                    index === safeIndex ? "w-6 bg-white" : "w-2 bg-white/60 hover:bg-white/90",
                  ].join(" ")}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
