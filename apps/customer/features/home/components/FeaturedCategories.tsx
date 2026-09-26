"use client";

import Link from "next/link";
import Image from "next/image";

interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

interface FeaturedCategoriesProps {
  categories: Category[];
  isLoading?: boolean;
}

export default function FeaturedCategories({
  categories,
  isLoading = false,
}: FeaturedCategoriesProps) {
  if (isLoading) {
    return (
      <section className="px-4 py-10">
        <div className="mx-auto max-w-7xl">
          {/* Header Skeleton */}
          <div className="mb-6 text-center">
            <div className="mx-auto h-3 w-20 animate-pulse rounded bg-[#E6EBE7]" />

            <div className="mx-auto mt-3 h-7 w-40 animate-pulse rounded bg-[#E6EBE7]" />
          </div>

          {/* Category Skeleton */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="aspect-square animate-pulse rounded-2xl bg-[var(--color-background)]"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) {
    return null;
  }

  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6F8075]">Explore</p>

          <h2 className="mt-2 text-2xl font-semibold text-[var(--color-text)]">Shop by Category</h2>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category._id}
              href={`/categories/${category.slug}`}
              className="
                group
                overflow-hidden
                rounded-2xl
                bg-[var(--color-background)]
                transition-all
                duration-250
                hover:shadow-md
              "
            >
              {/* Category Image */}
              <div className="relative aspect-square overflow-hidden">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="
                      (max-width: 640px) 50vw,
                      (max-width: 768px) 33vw,
                      (max-width: 1024px) 25vw,
                      16.67vw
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
                  <div className="flex h-full items-center justify-center bg-[var(--color-background)] px-3 text-center">
                    <span className="text-sm font-medium text-[#4A5B50]">{category.name}</span>
                  </div>
                )}
              </div>

              {/* Category Name */}
              <div className="px-3 py-3 text-center">
                <p
                  className="
                    text-sm
                    font-medium
                    text-[var(--color-text)]
                    transition-colors
                    duration-200
                    group-hover:text-[var(--color-primary)]
                  "
                >
                  {category.name}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
