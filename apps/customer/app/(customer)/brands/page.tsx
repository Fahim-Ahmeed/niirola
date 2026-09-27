"use client";

import BrandEmpty from "@/features/brands/components/BrandEmpty";
import BrandError from "@/features/brands/components/BrandError";
import BrandGrid from "@/features/brands/components/BrandGrid";
import BrandHeader from "@/features/brands/components/BrandHeader";
import BrandLoading from "@/features/brands/components/BrandLoading";
import { useBrands } from "@/features/brands/hooks/useBrands";

export default function BrandsPage() {
  const { brands, isLoading, isError, refetch } = useBrands();

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <BrandHeader />
        </div>

        <BrandLoading />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <BrandError onRetry={refetch} />
      </main>
    );
  }

  if (brands.length === 0) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <BrandEmpty />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <BrandHeader />
      </div>

      <BrandGrid brands={brands} />
    </main>
  );
}
