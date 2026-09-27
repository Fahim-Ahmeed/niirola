"use client";
import CategoryEmpty from "@/features/categories/components/CategoryEmpty";
import CategoryError from "@/features/categories/components/CategoryError";
import CategoryGrid from "@/features/categories/components/CategoryGrid";
import CategoryHeader from "@/features/categories/components/CategoryHeader";
import CategoryLoading from "@/features/categories/components/CategoryLoading";
import { useCategories } from "@/features/categories/hooks/useCategory";

export default function CategoriesPage() {
  const { categories, isLoading, isError, refetch } = useCategories();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <CategoryHeader />

      {isLoading && <CategoryLoading />}

      {!isLoading && isError && <CategoryError onRetry={refetch} />}

      {!isLoading && !isError && categories.length === 0 && <CategoryEmpty />}

      {!isLoading && !isError && categories.length > 0 && <CategoryGrid categories={categories} />}
    </main>
  );
}
