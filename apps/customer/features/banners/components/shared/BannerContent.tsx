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
  titleSize = "text-[28px] sm:text-4xl lg:text-5xl xl:text-[56px]",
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
        {/* TITLE */}
        {banner.title && (
          <h2
            className={`
              ${titleSize}
              font-bold
              leading-[1.12]
              tracking-[-0.02em]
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

        {/* SUBTITLE */}
        {banner.subtitle && (
          <p
            className="
              mt-3
              max-w-lg
              text-base
              font-medium
              leading-[1.5]
              text-white
              drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]
              sm:mt-4
              sm:text-lg
              lg:text-xl
              lg:leading-[1.55]
            "
            style={{
              color: appearance?.descriptionColor ?? undefined,
            }}
          >
            {banner.subtitle}
          </p>
        )}

        {/* DESCRIPTION */}
        {banner.description && (
          <p
            className="
              mt-3
              max-w-lg
              text-[15px]
              font-normal
              leading-[1.55]
              text-white/90
              drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]
              sm:mt-4
              sm:text-base
              lg:text-lg
              lg:leading-[1.6]
            "
            style={{
              color: appearance?.descriptionColor ?? undefined,
            }}
          >
            {banner.description}
          </p>
        )}

        {/* BUTTON */}
        {banner.buttonText && (
          <span
            className={`
              mt-5
              inline-flex
              min-h-10
              items-center
              justify-center
              rounded-full
              ${buttonSize}
              text-sm
              font-semibold
              leading-none
              shadow-lg
              transition-opacity
              duration-200
              hover:opacity-90
              sm:mt-6
              sm:min-h-11
              sm:text-[15px]
              lg:mt-7
              lg:min-h-12
              lg:text-base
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
