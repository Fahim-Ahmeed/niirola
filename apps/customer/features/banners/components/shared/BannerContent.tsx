"use client";

import type { CustomerBanner } from "../../types/banner.types";

interface BannerContentProps {
  banner: CustomerBanner;
  maxWidth?: string;
  titleSize?: string;
  buttonSize?: string;

  headingColor?: string | null;
  descriptionColor?: string | null;

  buttonBackgroundColor?: string | null;
  buttonTextColor?: string | null;
  buttonBorderColor?: string | null;
}

export default function BannerContent({
  banner,
  maxWidth = "max-w-xl",
  titleSize = "text-2xl sm:text-4xl lg:text-5xl",
  buttonSize = "px-5 py-2.5 sm:px-6 sm:py-3",

  headingColor,
  descriptionColor,

  buttonBackgroundColor,
  buttonTextColor,
  buttonBorderColor,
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
              drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]
            `}
            style={{
              color: headingColor ?? undefined,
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
              drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]
              sm:mt-3
              sm:text-base
              lg:text-lg
            "
            style={{
              color: descriptionColor ?? undefined,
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
              drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]
              sm:mt-3
              sm:block
            "
            style={{
              color: descriptionColor ?? undefined,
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
            `}
            style={{
              backgroundColor: buttonBackgroundColor ?? "var(--color-button)",
              color: buttonTextColor ?? "#ffffff",
              borderWidth: buttonBorderColor ? "1px" : undefined,
              borderStyle: buttonBorderColor ? "solid" : undefined,
              borderColor: buttonBorderColor ?? undefined,
            }}
          >
            {banner.buttonText}
          </span>
        )}
      </div>
    </div>
  );
}
