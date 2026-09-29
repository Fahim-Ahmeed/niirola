"use client";

import { useEffect, useRef, useState } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";

import type { CustomerBanner } from "../../types/banner.types";

import BannerContent from "../shared/BannerContent";
import BannerImage from "../shared/BannerImage";
import BannerLink from "../shared/BannerLink";

interface HeroBannerProps {
  banners: CustomerBanner[];
}

export default function HeroBanner({ banners }: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const currentIndex = banners.length > 0 ? Math.min(activeIndex, banners.length - 1) : 0;

  const hasMultipleBanners = banners.length > 1;

  /*
   * ============================================================
   * NAVIGATION
   * ============================================================
   */

  const goToNext = () => {
    if (!hasMultipleBanners) {
      return;
    }

    setActiveIndex((current) => (current === banners.length - 1 ? 0 : current + 1));
  };

  const goToPrevious = () => {
    if (!hasMultipleBanners) {
      return;
    }

    setActiveIndex((current) => (current === 0 ? banners.length - 1 : current - 1));
  };

  /*
   * ============================================================
   * REDUCED MOTION
   * ============================================================
   */

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updatePreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    updatePreference();

    mediaQuery.addEventListener("change", updatePreference);

    return () => {
      mediaQuery.removeEventListener("change", updatePreference);
    };
  }, []);

  /*
   * ============================================================
   * AUTOPLAY
   * ============================================================
   *
   * Autoplay stops when:
   * - only one banner exists
   * - user is hovering/focused
   * - reduced motion is enabled
   */

  useEffect(() => {
    if (!hasMultipleBanners || isPaused || prefersReducedMotion) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current === banners.length - 1 ? 0 : current + 1));
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, [banners.length, hasMultipleBanners, isPaused, prefersReducedMotion]);

  /*
   * ============================================================
   * TOUCH / SWIPE
   * ============================================================
   */

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;

    touchEndX.current = null;
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    touchEndX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) {
      return;
    }

    const distance = touchStartX.current - touchEndX.current;

    const minimumSwipeDistance = 50;

    if (Math.abs(distance) < minimumSwipeDistance) {
      touchStartX.current = null;
      touchEndX.current = null;
      return;
    }

    if (distance > 0) {
      goToNext();
    } else {
      goToPrevious();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  /*
   * ============================================================
   * EMPTY STATE
   * ============================================================
   */

  if (banners.length === 0) {
    return null;
  }

  return (
    <section aria-label="Hero promotions" className="px-4 py-4 sm:py-6">
      <div
        className="
          relative
          mx-auto
          w-full
          max-w-7xl
          overflow-hidden
          rounded-2xl
          bg-[var(--color-background)]
          shadow-sm
        "
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {banners.map((banner, index) => {
          const isActive = index === currentIndex;

          return (
            <div
              key={banner._id}
              className={`
                ${isActive ? "relative" : "pointer-events-none absolute inset-0"}
                w-full
                ${prefersReducedMotion ? "" : "transition-opacity duration-500 ease-in-out"}
                ${isActive ? "opacity-100" : "opacity-0"}
              `}
              aria-hidden={!isActive}
            >
              <div
                className="
                  relative
                  w-full
                  overflow-hidden
                  aspect-[16/9]
                  sm:aspect-[16/8]
                  md:aspect-[16/7]
                  lg:aspect-[16/6]
                  xl:aspect-[16/5.5]
                "
              >
                <BannerImage
                  banner={banner}
                  priority={index === 0}
                  sizes="
                    (max-width: 640px) calc(100vw - 2rem),
                    (max-width: 1280px) calc(100vw - 2rem),
                    1280px
                  "
                />

                <BannerContent
                  banner={banner}
                  maxWidth="
                    max-w-[78%]
                    sm:max-w-xl
                    lg:max-w-2xl
                  "
                  titleSize="
                    text-2xl
                    leading-[1.08]
                    sm:text-4xl
                    lg:text-5xl
                    xl:text-6xl
                  "
                  buttonSize="
                    px-4
                    py-2
                    text-sm
                    sm:px-6
                    sm:py-3
                    sm:text-base
                  "
                />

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
            </div>
          );
        })}

        {hasMultipleBanners && (
          <>
            {/* ==================================================
                PREVIOUS
            ================================================== */}

            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous hero banner"
              className="
                group
                absolute
                left-2
                top-1/2
                z-30
                flex
                h-9
                w-9
                -translate-y-1/2
                items-center
                justify-center
                rounded-full
                bg-black/25
                text-white
                shadow-sm
                backdrop-blur-md
                transition-all
                duration-200
                hover:bg-black/45
                focus:outline-none
                focus:ring-2
                focus:ring-white/90
                sm:left-4
                sm:h-10
                sm:w-10
                lg:left-5
                lg:h-11
                lg:w-11
              "
            >
              <ChevronLeft
                className="
                  h-5
                  w-5
                  transition-transform
                  duration-200
                  group-hover:-translate-x-0.5
                  sm:h-6
                  sm:w-6
                "
                aria-hidden="true"
              />
            </button>

            {/* ==================================================
                NEXT
            ================================================== */}

            <button
              type="button"
              onClick={goToNext}
              aria-label="Next hero banner"
              className="
                group
                absolute
                right-2
                top-1/2
                z-30
                flex
                h-9
                w-9
                -translate-y-1/2
                items-center
                justify-center
                rounded-full
                bg-black/25
                text-white
                shadow-sm
                backdrop-blur-md
                transition-all
                duration-200
                hover:bg-black/45
                focus:outline-none
                focus:ring-2
                focus:ring-white/90
                sm:right-4
                sm:h-10
                sm:w-10
                lg:right-5
                lg:h-11
                lg:w-11
              "
            >
              <ChevronRight
                className="
                  h-5
                  w-5
                  transition-transform
                  duration-200
                  group-hover:translate-x-0.5
                  sm:h-6
                  sm:w-6
                "
                aria-hidden="true"
              />
            </button>

            {/* ==================================================
                DOTS
            ================================================== */}

            <div
              className="
                absolute
                bottom-3
                left-1/2
                z-30
                flex
                -translate-x-1/2
                items-center
                gap-1.5
                rounded-full
                bg-black/20
                px-2.5
                py-1.5
                backdrop-blur-md
                sm:bottom-4
                sm:gap-2
                sm:px-3
                sm:py-2
              "
              aria-label="Hero banner navigation"
            >
              {banners.map((banner, index) => {
                const isCurrent = index === currentIndex;

                return (
                  <button
                    key={banner._id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Go to hero banner ${index + 1}`}
                    aria-current={isCurrent ? "true" : undefined}
                    className={`
                      h-1.5
                      rounded-full
                      transition-all
                      duration-300
                      focus:outline-none
                      focus:ring-2
                      focus:ring-white
                      focus:ring-offset-1
                      ${isCurrent ? "w-6 bg-white sm:w-7" : "w-1.5 bg-white/55 hover:bg-white/80"}
                    `}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
