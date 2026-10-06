import Image from "next/image";
import Link from "next/link";

import type { Brand } from "../types/brand.types";

interface BrandCardProps {
  brand: Brand;
}

export default function BrandCard({ brand }: BrandCardProps) {
  const appearance = brand.appearance;

  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="
        group
        flex
        h-full
        flex-col
        overflow-hidden
        rounded-2xl
        border
        p-4
        transition-[transform,box-shadow,border-color]
        duration-200
        hover:-translate-y-0.5
        hover:shadow-md
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-offset-2
        sm:p-5
      "
      style={{
        backgroundColor: appearance?.cardBackgroundColor ?? "#FFFFFF",
        borderColor: appearance?.cardBorderColor ?? "#E5EAE7",
      }}
    >
      {/* Logo */}
      <div
        className="
          flex
          aspect-square
          w-full
          shrink-0
          items-center
          justify-center
          overflow-hidden
          rounded-xl
        "
        style={{
          backgroundColor: appearance?.logoBackgroundColor ?? "var(--color-accent)",
        }}
      >
        {brand.logo?.url ? (
          <Image
            src={brand.logo.url}
            alt={brand.logo.alt || `${brand.name} logo`}
            width={180}
            height={180}
            sizes="(max-width: 640px) 42vw, (max-width: 1024px) 28vw, 180px"
            className="
              h-full
              w-full
              object-contain
              p-6
              transition-transform
              duration-300
              ease-out
              group-hover:scale-105
            "
          />
        ) : (
          <span
            className="
              px-4
              text-center
              text-2xl
              font-semibold
              leading-tight
            "
            style={{
              color: appearance?.titleColor ?? "var(--color-primary)",
            }}
          >
            {brand.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      {/* Brand information */}
      <div className="flex flex-1 flex-col">
        {/* Brand name */}
        <h2
          className="
            mt-4
            flex
            min-h-[24px]
            items-center
            justify-center
            text-center
            text-base
            font-semibold
            leading-6
            transition-colors
            duration-200
          "
          style={{
            color: appearance?.titleColor ?? "var(--color-text)",
          }}
        >
          <span className="line-clamp-1">{brand.name}</span>
        </h2>

        {/* Description */}
        <div className="mt-1 min-h-[40px]">
          {brand.description ? (
            <p
              className="
                line-clamp-2
                text-center
                text-xs
                leading-5
              "
              style={{
                color: appearance?.descriptionColor ?? "#7A8A80",
              }}
            >
              {brand.description}
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
