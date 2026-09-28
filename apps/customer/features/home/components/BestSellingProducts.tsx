"use client";

import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";
import ProductSection from "@/features/products/components/ProductSection";
import { useGetProductsQuery } from "@/store/api/productsApi";

export default function BestSellingProducts() {
  const { data, isLoading, isError } = useGetProductsQuery({
    sort: "best_selling",
    page: 1,
    limit: 8,
  });

  return (
    <section className="px-4 py-10">
      <div className="mx-auto w-full max-w-7xl">
        <HomepageSectionHeader
          eyebrow="Popular Picks"
          title="Best Sellers"
          description="Discover products loved by our customers."
          href="/shop?sort=best_selling"
          linkLabel="View All"
        />

        <ProductSection
          title="Best Sellers"
          products={data?.data ?? []}
          isLoading={isLoading}
          isError={isError}
          loadingCount={8}
          emptyMessage="No best selling products found."
          showHeader={false}
        />
      </div>
    </section>
  );
}
