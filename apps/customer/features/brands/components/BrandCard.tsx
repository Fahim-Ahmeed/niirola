import Image from "next/image";
import Link from "next/link";

import type { Brand } from "../types/brand.types";

interface BrandCardProps {
  brand: Brand;
}

export default function BrandCard({ brand }: BrandCardProps) {
  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="
        group
        rounded-2xl
        border
        border-[#E5EAE7]
        bg-white
        p-4
        transition
        duration-200
        hover:-translate-y-1
        hover:border-[var(--color-primary)]/30
        hover:shadow-md
        sm:p-5
      "
    >
      <div
        className="
          flex
          aspect-square
          items-center
          justify-center
          overflow-hidden
          rounded-xl
          bg-[var(--color-accent)]
        "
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
          <span className="px-4 text-center text-2xl font-semibold text-[var(--color-primary)]">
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
          text-[var(--color-text)]
          transition
          group-hover:text-[var(--color-primary)]
        "
      >
        {brand.name}
      </h2>

      {brand.description && (
        <p className="mt-1 line-clamp-2 text-center text-xs leading-5 text-[#7A8A80]">
          {brand.description}
        </p>
      )}
    </Link>
  );
}
