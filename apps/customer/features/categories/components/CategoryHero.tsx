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
        p-6
        sm:p-8
        lg:p-10
      "
      style={{
        backgroundColor: appearance?.cardBackgroundColor ?? "var(--color-light)",
        borderColor: appearance?.cardBorderColor ?? "#E5EAE7",
      }}
    >
      <div
        className="
          flex
          min-h-[190px]
          items-center
          gap-6
          sm:min-h-[220px]
          sm:gap-8
          lg:gap-10
        "
      >
        {/* Category Image */}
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
            lg:h-40
            lg:w-40
          "
          style={{
            backgroundColor: appearance?.cardBackgroundColor ?? "#FFFFFF",
          }}
        >
          {category.image?.url ? (
            <Image
              src={category.image.url}
              alt={category.image.alt || `${category.name} category`}
              width={160}
              height={160}
              sizes="160px"
              className="
                h-full
                w-full
                object-cover
              "
            />
          ) : (
            <span
              className="
                text-4xl
                font-semibold
                sm:text-5xl
              "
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

        {/* Category Information */}
        <div className="min-w-0 flex-1">
          <p
            className="
              text-xs
              font-semibold
              uppercase
              tracking-[0.14em]
              sm:text-sm
            "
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
              leading-tight
              tracking-tight
              sm:text-3xl
              lg:text-4xl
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
                w-full
                text-sm
                leading-6
                sm:text-base
                sm:leading-7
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
