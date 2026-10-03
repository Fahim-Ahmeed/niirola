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

  const appearance = banner.appearance;

  const hasButtonBorder = appearance?.buttonBorderColor != null;

  return (
    <div className="absolute inset-0 z-10 flex items-center">
      <div
        className={`
          w-full
          ${maxWidth}
          px-5
          py-6
          sm:px-8
          sm:py-8
          lg:px-12
          lg:py-10
        `}
      >
        {banner.title && (
          <h2
            className={`
              ${titleSize}
              font-bold
              leading-[1.08]
              tracking-tight
              text-white
              drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]
            `}
            style={{
              color: appearance?.headingColor ?? undefined,
            }}
          >
            {banner.title}
          </h2>
        )}

        {banner.subtitle && (
          <p
            className="
              mt-2
              max-w-lg
              text-sm
              font-medium
              leading-6
              text-white
              drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]
              sm:mt-3
              sm:text-base
              lg:text-lg
            "
            style={{
              color: appearance?.descriptionColor ?? undefined,
            }}
          >
            {banner.subtitle}
          </p>
        )}

        {banner.description && (
          <p
            className="
              mt-2
              hidden
              max-w-lg
              text-sm
              leading-6
              text-white/90
              drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]
              sm:mt-3
              sm:block
            "
            style={{
              color: appearance?.descriptionColor ?? undefined,
            }}
          >
            {banner.description}
          </p>
        )}

        {banner.buttonText && (
          <span
            className={`
              mt-4
              inline-flex
              items-center
              justify-center
              rounded-full
              ${buttonSize}
              text-sm
              font-semibold
              shadow-lg
              transition-opacity
              duration-200
              hover:opacity-90
              sm:mt-5
              ${hasButtonBorder ? "border" : ""}
            `}
            style={{
              backgroundColor: appearance?.buttonBackgroundColor ?? "var(--color-button)",
              color: appearance?.buttonTextColor ?? "#ffffff",
              borderColor: hasButtonBorder
                ? (appearance?.buttonBorderColor ?? undefined)
                : undefined,
            }}
          >
            {banner.buttonText}
          </span>
        )}
      </div>
    </div>
  );
}
