'use client';

import CategoryCard from './CategoryCard';
import type { AdminCategory } from '../types/category.types';

interface CategoryListProps {
  categories: AdminCategory[];
  isLoading?: boolean;
  isMutating?: boolean;
  isActivating?: boolean;
  isDeactivating?: boolean;
  onActivate: (categoryId: string) => Promise<unknown>;
  onDeactivate: (categoryId: string) => Promise<unknown>;
}

export default function CategoryList({
  categories,
  isLoading = false,
  isMutating = false,
  isActivating = false,
  isDeactivating = false,
  onActivate,
  onDeactivate,
}: CategoryListProps) {
  if (isLoading) {
    return (
      <section
        aria-label="Loading categories"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="h-40 animate-pulse bg-[#F3F6F4]" />

            <div className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 animate-pulse rounded bg-[#F3F6F4]" />
                  <div className="h-3 w-24 animate-pulse rounded bg-[#F3F6F4]" />
                </div>

                <div className="h-6 w-16 animate-pulse rounded-full bg-[#F3F6F4]" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="h-20 animate-pulse rounded-lg bg-[#F3F6F4]" />
                <div className="h-20 animate-pulse rounded-lg bg-[#F3F6F4]" />
              </div>

              <div className="flex gap-2 border-t border-gray-100 pt-4">
                <div className="h-9 flex-1 animate-pulse rounded-lg bg-[#F3F6F4]" />
                <div className="h-9 flex-1 animate-pulse rounded-lg bg-[#F3F6F4]" />
              </div>
            </div>
          </div>
        ))}
      </section>
    );
  }

  if (categories.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
        <h2 className="text-base font-semibold text-[#164536]">No categories found</h2>

        <p className="mt-1 text-sm text-gray-500">
          There are no categories matching your current filters.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Categories">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard
            key={category._id}
            category={category}
            isMutating={isMutating}
            isActivating={isActivating}
            isDeactivating={isDeactivating}
            onActivate={onActivate}
            onDeactivate={onDeactivate}
          />
        ))}
      </div>
    </section>
  );
}
