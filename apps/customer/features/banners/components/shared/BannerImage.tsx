"use client";

import type { CustomerBanner } from "../../types/banner.types";

interface BannerImageProps {
  banner: CustomerBanner;
  priority?: boolean;
  sizes?: string;
  className?: string;
  overlayColor?: string | null;
  overlayOpacity?: number | null;
}

export default function BannerImage({
  banner,
  priority = false,
  className = "object-cover object-center",
  overlayColor,
  overlayOpacity,
}: BannerImageProps) {
  const desktopImage = banner.desktopImage;

  const mobileImage = banner.mobileImage?.url ? banner.mobileImage : desktopImage;

  const desktopAlt = desktopImage.alt?.trim() || banner.title?.trim() || "Banner";

  const mobileAlt = mobileImage.alt?.trim() || banner.title?.trim() || "Banner";

  const hasOverlay =
    Boolean(overlayColor) &&
    overlayOpacity !== null &&
    overlayOpacity !== undefined &&
    overlayOpacity > 0;

  return (
    <picture className="absolute inset-0 block h-full w-full">
      {banner.mobileImage?.url && (
        <source media="(max-width: 639px)" srcSet={banner.mobileImage.url} />
      )}

      <img
        src={desktopImage.url}
        alt={desktopAlt}
        className={`h-full w-full ${className}`}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
      />

      {hasOverlay && (
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundColor: overlayColor ?? undefined,
            opacity: (overlayOpacity ?? 0) / 100,
          }}
        />
      )}

      {banner.mobileImage?.url && <span className="sr-only">{mobileAlt}</span>}
    </picture>
  );
}
