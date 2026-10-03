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
        rounded-2xl
        border
        p-4
        transition
        duration-200
        hover:-translate-y-1
        hover:shadow-md
        sm:p-5
      "
      style={{
        backgroundColor: appearance?.cardBackgroundColor ?? "#ffffff",
        borderColor: appearance?.cardBorderColor ?? "#E5EAE7",
      }}
    >
      <div
        className="
          flex
          aspect-square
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
            className="
              h-full
              w-full
              object-contain
              p-6
              transition
              duration-300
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
            "
            style={{
              color: appearance?.titleColor ?? "var(--color-primary)",
            }}
          >
            {brand.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <h2
        className="
          mt-4
          text-center
          text-base
          font-semibold
          transition
        "
        style={{
          color: appearance?.titleColor ?? "var(--color-text)",
        }}
      >
        {brand.name}
      </h2>

      {brand.description && (
        <p
          className="
            mt-1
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
      )}
    </Link>
  );
}
