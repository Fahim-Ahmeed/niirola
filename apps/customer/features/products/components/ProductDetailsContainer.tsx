"use client";

import { useGetProductBySlugQuery } from "@/store/api/productsApi";

import ProductDetails from "./ProductDetails";

interface ProductDetailsContainerProps {
  slug: string;
}

export default function ProductDetailsContainer({ slug }: ProductDetailsContainerProps) {
  const { data, isLoading, isFetching, isError } = useGetProductBySlugQuery(slug, {
    refetchOnMountOrArgChange: true,
  });

  if (isLoading || isFetching) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Product Gallery Skeleton */}
          <div className="aspect-square animate-pulse rounded-2xl bg-[var(--color-background)]" />

          {/* Product Information Skeleton */}
          <div className="flex flex-col space-y-4">
            {/* Brand */}
            <div className="h-3 w-24 animate-pulse rounded bg-[#E6EBE7]" />

            {/* Product Name */}
            <div className="h-8 w-3/4 animate-pulse rounded bg-[#E6EBE7]" />

            {/* Rating */}
            <div className="h-4 w-28 animate-pulse rounded bg-[#E6EBE7]" />

            {/* Description */}
            <div className="space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-[#E6EBE7]" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-[#E6EBE7]" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-[#E6EBE7]" />
            </div>

            {/* Price */}
            <div className="h-7 w-32 animate-pulse rounded bg-[#E6EBE7]" />

            {/* Variant Selector */}
            <div className="h-12 w-full animate-pulse rounded-xl bg-[var(--color-background)]" />

            {/* Add to Cart */}
            <div className="h-12 w-full animate-pulse rounded-xl bg-[#E6EBE7] sm:w-40" />
          </div>
        </div>
      </main>
    );
  }

  if (isError || !data?.data) {
    return (
      <main className="flex min-h-[400px] items-center justify-center px-4">
        <p className="text-sm text-[#64766A]">Product could not be found.</p>
      </main>
    );
  }

  return <ProductDetails product={data.data} />;
}
