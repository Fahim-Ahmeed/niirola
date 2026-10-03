import Image from "next/image";

import type { Category } from "@/features/categories/types/category.types";

interface CategoryHeroProps {
  category: Category;
}

export default function CategoryHero({ category }: CategoryHeroProps) {
  const appearance = category.appearance;

  const hasOverlay = Boolean(appearance?.overlayColor) && (appearance?.overlayOpacity ?? 0) > 0;

  return (
    <section
      className="
        relative
        mb-10
        overflow-hidden
        rounded-2xl
        border
        p-5
        sm:p-8
      "
      style={{
        backgroundColor: appearance?.cardBackgroundColor ?? "var(--color-light)",
        borderColor: appearance?.cardBorderColor ?? "#E5EAE7",
      }}
    >
      <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
        <div
          className="
            relative
            flex
            h-28
            w-28
            shrink-0
            items-center
            justify-center
            overflow-hidden
            rounded-2xl
            shadow-sm
            sm:h-36
            sm:w-36
          "
          style={{
            backgroundColor: appearance?.cardBackgroundColor ?? "#ffffff",
          }}
        >
          {category.image?.url ? (
            <Image
              src={category.image.url}
              alt={category.image.alt || `${category.name} category`}
              width={144}
              height={144}
              className="h-full w-full object-cover"
            />
          ) : (
            <span
              className="text-4xl font-semibold"
              style={{
                color: appearance?.titleColor ?? "var(--color-primary)",
              }}
            >
              {category.name.charAt(0).toUpperCase()}
            </span>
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

        <div>
          <p
            className="text-sm font-medium"
            style={{
              color: appearance?.titleColor ?? "var(--color-primary)",
            }}
          >
            Category Collection
          </p>

          <h1
            className="
              mt-1
              text-2xl
              font-semibold
              tracking-tight
              sm:text-3xl
            "
            style={{
              color: appearance?.titleColor ?? "var(--color-text)",
            }}
          >
            {category.name}
          </h1>

          {category.description && (
            <p
              className="
                mt-3
                max-w-2xl
                text-sm
                leading-6
              "
              style={{
                color: appearance?.descriptionColor ?? "#687970",
              }}
            >
              {category.description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
