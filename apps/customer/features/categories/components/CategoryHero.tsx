import Image from "next/image";

import type { Category } from "@/features/categories/types/category.types";

interface CategoryHeroProps {
  category: Category;
}

export default function CategoryHero({ category }: CategoryHeroProps) {
  return (
    <section className="mb-10 rounded-2xl border border-[#E5EAE7] bg-[var(--color-light)] p-5 sm:p-8">
      <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm sm:h-36 sm:w-36">
          {category.image?.url ? (
            <Image
              src={category.image.url}
              alt={category.image.alt || `${category.name} category`}
              width={144}
              height={144}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-4xl font-semibold text-[var(--color-primary)]">
              {category.name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div>
          <p className="text-sm font-medium text-[var(--color-primary)]">Category Collection</p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--color-text)] sm:text-3xl">
            {category.name}
          </h1>

          {category.description && (
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#687970]">
              {category.description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
