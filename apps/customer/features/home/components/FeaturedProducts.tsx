"use client";

import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";
import ProductSection from "@/features/products/components/ProductSection";
import { useGetProductsQuery } from "@/store/api/productsApi";

export default function FeaturedProducts() {
  const { data, isLoading, isError } = useGetProductsQuery({
    page: 1,
    limit: 8,
  });

  return (
    <section className="px-4 py-10">
      <div className="mx-auto w-full max-w-7xl">
        <HomepageSectionHeader
          eyebrow="Featured"
          title="Featured Products"
          description="Discover some of our products selected for you."
          href="/shop"
          linkLabel="View All"
        />

        <ProductSection
          title="Featured Products"
          products={data?.data ?? []}
          isLoading={isLoading}
          isError={isError}
          loadingCount={8}
          emptyMessage="No featured products found."
          showHeader={false}
        />
      </div>
    </section>
  );
}
