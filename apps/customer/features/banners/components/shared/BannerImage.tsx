"use client";

import Image from "next/image";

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
  className = "object-cover",
}: BannerImageProps) {
  const desktopImage = banner.desktopImage;

  const mobileImage = banner.mobileImage?.url ? banner.mobileImage : desktopImage;

  const desktopAlt = desktopImage.alt?.trim() || banner.title?.trim() || "Banner";

  const mobileAlt = mobileImage.alt?.trim() || banner.title?.trim() || "Banner";

  return (
    <picture className="absolute inset-0 block">
      {banner.mobileImage?.url && (
        <source media="(max-width: 639px)" srcSet={banner.mobileImage.url} />
      )}

      <Image
        src={desktopImage.url}
        alt={desktopAlt}
        fill
        priority={priority}
        sizes={sizes}
        className={className}
      />

      {banner.mobileImage?.url && <span className="sr-only">{mobileAlt}</span>}
    </picture>
  );
}
