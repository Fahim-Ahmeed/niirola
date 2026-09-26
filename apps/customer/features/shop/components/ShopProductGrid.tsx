"use client";

import { AlertCircle, PackageSearch } from "lucide-react";

import ProductCard from "@/features/products/components/ProductCard";
import { useGetProductsQuery } from "@/store/api/productsApi";

export default function ShopProductGrid() {
  const { data, isLoading, isFetching, isError } = useGetProductsQuery();

  const products = data?.data ?? [];

  /*
   * =====================================================
   * LOADING
   * =====================================================
   */

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-[#E8ECE8] bg-white">
            <div className="aspect-square animate-pulse bg-[#F3F6F4]" />

            <div className="space-y-3 p-4">
              <div className="h-3 w-20 animate-pulse rounded bg-[#E8ECE8]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#E8ECE8]" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-[#E8ECE8]" />
              <div className="h-5 w-24 animate-pulse rounded bg-[#E8ECE8]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  /*
   * =====================================================
   * ERROR
   * =====================================================
   */

  if (isError) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
          <AlertCircle size={25} />
        </div>

        <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
          Unable to load products
        </h2>

        <p className="mt-1 max-w-sm text-sm text-[#7A8A80]">
          Something went wrong while loading the products. Please try again.
        </p>
      </div>
    );
  }

  /*
   * =====================================================
   * EMPTY
   * =====================================================
   */

  if (products.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F1EC] text-[var(--color-primary)]">
          <PackageSearch size={25} />
        </div>

        <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">No products found</h2>

        <p className="mt-1 text-sm text-[#7A8A80]">
          There are no products available at the moment.
        </p>
      </div>
    );
  }

  /*
   * =====================================================
   * PRODUCT GRID
   * =====================================================
   */

  return (
    <div className="relative">
      {isFetching && !isLoading && (
        <div className="absolute right-0 top-0 z-10 rounded-lg bg-white/90 px-3 py-1.5 text-xs text-[#6F8075] shadow-sm">
          Updating...
        </div>
      )}

      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
