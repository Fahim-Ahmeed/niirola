"use client";

import type { CustomerBanner } from "../../types/banner.types";

interface BannerImageProps {
  banner: CustomerBanner;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

export default function BannerImage({
  banner,
  priority = false,
  sizes = "100vw",
  className = "",
}: BannerImageProps) {
  const desktopImage = banner.desktopImage;
  const mobileImage = banner.mobileImage;

  const desktopAlt = desktopImage.alt?.trim() || banner.title?.trim() || "Banner";

  const mobileAlt = mobileImage?.alt?.trim() || banner.title?.trim() || "Banner";

  const appearance = banner.appearance;

  const overlayColor = appearance?.overlayColor;
  const overlayOpacity = appearance?.overlayOpacity ?? 0;

  const hasOverlay = Boolean(overlayColor) && overlayOpacity > 0;

  return (
    <div className="relative w-full">
      <picture className="block w-full">
        {mobileImage?.url && <source media="(max-width: 639px)" srcSet={mobileImage.url} />}

        <img
          src={desktopImage.url}
          alt={mobileImage?.url ? mobileAlt : desktopAlt}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className={`
            block
            h-auto
            w-full
            max-w-none
            ${className}
          `}
        />
      </picture>

      {hasOverlay && (
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
            z-[1]
          "
          style={{
            backgroundColor: overlayColor ?? undefined,
            opacity: overlayOpacity,
          }}
        />
      )}
    </div>
  );
}
