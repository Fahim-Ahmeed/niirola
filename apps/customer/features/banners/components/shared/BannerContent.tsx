"use client";

import type { CustomerBanner } from "../../types/banner.types";

interface BannerContentProps {
  banner: CustomerBanner;
  maxWidth?: string;
  titleSize?: string;
  buttonSize?: string;
}

export default function BannerContent({
  banner,
  maxWidth = "max-w-xl",
  titleSize = "text-2xl sm:text-4xl lg:text-5xl",
  buttonSize = "px-5 py-2.5 sm:px-6 sm:py-3",
}: BannerContentProps) {
  const hasContent =
    Boolean(banner.title) ||
    Boolean(banner.subtitle) ||
    Boolean(banner.description) ||
    Boolean(banner.buttonText);

  if (!hasContent) {
    return null;
  }

  return (
    <div className="absolute inset-0 z-10 flex items-center">
      <div className={`${maxWidth} px-6 py-8 sm:px-8 lg:px-12`}>
        {banner.title && (
          <h2 className={`${titleSize} font-bold leading-tight text-white drop-shadow-md`}>
            {banner.title}
          </h2>
        )}

        {banner.subtitle && (
          <p className="mt-2 text-sm font-medium text-white drop-shadow-md sm:text-base lg:text-lg">
            {banner.subtitle}
          </p>
        )}

        {banner.description && (
          <p className="mt-2 hidden max-w-lg text-sm text-white/90 drop-shadow-md sm:block">
            {banner.description}
          </p>
        )}

        {banner.buttonText && (
          <span
            className={`mt-4 inline-flex items-center rounded-full bg-[var(--color-button)] ${buttonSize} text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-90`}
          >
            {banner.buttonText}
          </span>
        )}
      </div>
    </div>
  );
}
