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
        overflow-hidden
        rounded-2xl
        border
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-lg
        focus:outline-none
        focus:ring-2
        focus:ring-[var(--color-primary)]
        focus:ring-offset-2
      "
      style={{
        backgroundColor: appearance?.cardBackgroundColor ?? "#ffffff",
        borderColor: appearance?.cardBorderColor ?? "#E5EAE7",
      }}
    >
      <div className="relative aspect-square overflow-hidden bg-[var(--color-accent)]">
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
              duration-500
              ease-out
              group-hover:scale-105
            "
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center">
            <span
              className="text-3xl font-semibold"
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

      <div className="p-4">
        <h2
          className="
            line-clamp-1
            text-sm
            font-semibold
            transition-colors
            duration-200
            sm:text-base
          "
          style={{
            color: appearance?.titleColor ?? "var(--color-text)",
          }}
        >
          {category.name}
        </h2>

        {category.description && (
          <p
            className="
              mt-1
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
        )}
      </div>
    </Link>
  );
}
