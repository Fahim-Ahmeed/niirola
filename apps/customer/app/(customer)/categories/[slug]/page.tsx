"use client";

import Link from "next/link";
import { use } from "react";

import BannerSection from "@/features/banners/components/BannerSection";
import CategoryBreadcrumb from "@/features/categories/components/CategoryBreadcrumb";
import CategoryHero from "@/features/categories/components/CategoryHero";
import CategoryLoading from "@/features/categories/components/CategoryLoading";
import CategoryProductsEmpty from "@/features/categories/components/CategoryProductsEmpty";
import CategoryProductsError from "@/features/categories/components/CategoryProductsError";
import CategoryProductsGrid from "@/features/categories/components/CategoryProductsGrid";
import CategoryProductsHeader from "@/features/categories/components/CategoryProductsHeader";
import { useCategory } from "@/features/categories/hooks/useCategory";

interface CategorySlugPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function CategorySlugPage({ params }: CategorySlugPageProps) {
  const { slug } = use(params);

  const {
    category,
    products,
    isCategoryLoading,
    isCategoryError,
    isProductsLoading,
    isProductsError,
    refetchCategory,
    refetchProducts,
  } = useCategory(slug);

  const isLoading = isCategoryLoading || isProductsLoading;

  const handleRetry = () => {
    refetchCategory();
    refetchProducts();
  };

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4">
        <CategoryLoading label="Loading category" />
      </main>
    );
  }

  if (isCategoryError || !category) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-7xl flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">Category unavailable</h1>

        <p className="mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
          We couldn’t find this category. It may have been removed or is currently unavailable.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <Link
            href="/categories"
            className="
              rounded-lg
              border
              border-[#DCE4DF]
              bg-white
              px-5
              py-2.5
              text-sm
              font-medium
              text-[var(--color-text)]
              transition
              hover:bg-[var(--color-light)]
              focus:outline-none
              focus:ring-2
              focus:ring-[var(--color-primary)]
              focus:ring-offset-2
            "
          >
            Browse Categories
          </Link>

          <button
            type="button"
            onClick={handleRetry}
            className="
              rounded-lg
              bg-[var(--color-primary)]
              px-5
              py-2.5
              text-sm
              font-medium
              text-white
              transition
              hover:opacity-90
              focus:outline-none
              focus:ring-2
              focus:ring-[var(--color-primary)]
              focus:ring-offset-2
            "
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <CategoryBreadcrumb categoryName={category.name} />

      <BannerSection placement="category" categorySlug={slug} />

      <CategoryHero category={category} />

      {isProductsError && <CategoryProductsError onRetry={refetchProducts} />}

      {!isProductsError && products.length === 0 && (
        <CategoryProductsEmpty categoryName={category.name} />
      )}

      {!isProductsError && products.length > 0 && (
        <>
          <CategoryProductsHeader categoryName={category.name} productCount={products.length} />

          <CategoryProductsGrid products={products} />
        </>
      )}
    </main>
  );
}
