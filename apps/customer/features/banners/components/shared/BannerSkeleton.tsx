"use client";

import type { BannerPlacement } from "../../types/banner.types";

interface BannerSkeletonProps {
  placement: BannerPlacement;
}

export default function BannerSkeleton({ placement }: BannerSkeletonProps) {
  const isHero = placement === "homepage_hero";

  return (
    <section aria-hidden="true" className="w-full">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={[
            "w-full animate-pulse overflow-hidden rounded-2xl",
            isHero ? "aspect-[16/7] sm:aspect-[16/6]" : "aspect-[16/6] sm:aspect-[16/5]",
          ].join(" ")}
          style={{
            backgroundColor: "var(--color-background)",
          }}
        />
      </div>
    </section>
  );
}
