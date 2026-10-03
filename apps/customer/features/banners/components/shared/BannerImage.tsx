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
  className = "object-cover object-center",
}: BannerImageProps) {
  const desktopImage = banner.desktopImage;

  const mobileImage = banner.mobileImage?.url ? banner.mobileImage : desktopImage;

  const desktopAlt = desktopImage.alt?.trim() || banner.title?.trim() || "Banner";

  const mobileAlt = mobileImage.alt?.trim() || banner.title?.trim() || "Banner";

  const appearance = banner.appearance;
  console.log("BANNER OVERLAY DEBUG:", {
    bannerId: banner._id,
    appearance: banner.appearance,
    overlayColor: appearance?.overlayColor,
    overlayOpacity: appearance?.overlayOpacity,
  });
  const overlayColor = appearance?.overlayColor;
  const overlayOpacity = appearance?.overlayOpacity ?? 0;

  const hasOverlay = Boolean(overlayColor) && overlayOpacity > 0;

  return (
    <div className="absolute inset-0">
      {/* IMAGE */}
      <picture className="absolute inset-0 z-0 block h-full w-full">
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

        {banner.mobileImage?.url && <span className="sr-only">{mobileAlt}</span>}
      </picture>

      {/* OVERLAY */}
      {hasOverlay && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1]"
          style={{
            backgroundColor: overlayColor ?? undefined,
            opacity: overlayOpacity ?? 0,
          }}
        />
      )}
    </div>
  );
}
