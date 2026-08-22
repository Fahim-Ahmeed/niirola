"use client";

import ProductSection from "@/features/products/components/ProductSection";
import { useGetProductsQuery } from "@/store/api/productsApi";

export default function FeaturedProducts() {
  const { data, isLoading, isError } = useGetProductsQuery();

  return (
    <ProductSection
      eyebrow="Featured"
      title="Featured Products"
      products={data?.data ?? []}
      isLoading={isLoading}
      isError={isError}
    />
  );
}
