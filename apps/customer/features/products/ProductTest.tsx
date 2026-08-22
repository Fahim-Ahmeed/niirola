"use client";

import ProductGrid from "./components/ProductGrid";
import ProductGridSkeleton from "./components/ProductGridSkeleton";
import { useGetProductsQuery } from "../../store/api/productsApi";

export default function ProductTest() {
  const { data, isLoading, isError } = useGetProductsQuery();

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ProductGridSkeleton count={8} />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="flex min-h-[300px] items-center justify-center px-4">
        <p className="text-sm text-[#6F8075]">Failed to load products.</p>
      </main>
    );
  }

  const products = data?.data ?? [];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <ProductGrid products={products} />
    </main>
  );
}
