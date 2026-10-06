import Image from "next/image";
import Link from "next/link";

import type { Category } from "@/features/categories/types/category.types";

interface CategoryCardProps {
  category: Category;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const appearance = category.appearance;

  const hasOverlay = Boolean(appearance?.overlayColor) && (appearance?.overlayOpacity ?? 0) > 0;

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="
        group
        flex
        h-full
        flex-col
        overflow-hidden
        rounded-2xl
        border
        transition-[transform,box-shadow,border-color]
        duration-200
        hover:-translate-y-0.5
        hover:shadow-md
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--color-primary)]
        focus-visible:ring-offset-2
      "
      style={{
        backgroundColor: appearance?.cardBackgroundColor ?? "#FFFFFF",
        borderColor: appearance?.cardBorderColor ?? "#E5EAE7",
      }}
    >
      {/* Category Image */}
      <div
        className="
          relative
          aspect-square
          w-full
          shrink-0
          overflow-hidden
        "
        style={{
          backgroundColor: appearance?.cardBackgroundColor ?? "var(--color-accent)",
        }}
      >
        {category.image?.url ? (
          <Image
            src={category.image.url}
            alt={category.image.alt || `${category.name} category`}
            fill
            sizes="
              (max-width: 640px) 50vw,
              (max-width: 1024px) 33vw,
              (max-width: 1280px) 25vw,
              20vw
            "
            className="
              object-cover
              transition-transform
              duration-300
              ease-out
              group-hover:scale-105
            "
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center">
            <span
              className="
                text-3xl
                font-semibold
                leading-tight
              "
              style={{
                color: appearance?.titleColor ?? "var(--color-primary)",
              }}
            >
              {category.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        {hasOverlay && (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundColor: appearance?.overlayColor ?? undefined,
              opacity: appearance?.overlayOpacity ?? 0,
            }}
          />
        )}
      </div>

      {/* Category Information */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Category Name */}
        <h2
          className="
            flex
            min-h-[24px]
            items-center
            text-sm
            font-semibold
            leading-6
            transition-colors
            duration-200
            sm:text-base
          "
          style={{
            color: appearance?.titleColor ?? "var(--color-text)",
          }}
        >
          <span className="line-clamp-1">{category.name}</span>
        </h2>

        {/* Description */}
        <div className="mt-1 min-h-[40px]">
          {category.description ? (
            <p
              className="
                line-clamp-2
                text-xs
                leading-5
                sm:text-sm
              "
              style={{
                color: appearance?.descriptionColor ?? "#7A8A80",
              }}
            >
              {category.description}
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
