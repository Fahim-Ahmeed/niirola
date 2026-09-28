"use client";

import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";
import ProductSection from "@/features/products/components/ProductSection";
import { useGetProductsQuery } from "@/store/api/productsApi";

export default function NewArrivals() {
  const { data, isLoading, isError } = useGetProductsQuery({
    sort: "newest",
    page: 1,
    limit: 8,
  });

  return (
    <section className="px-4 py-10">
      <div className="mx-auto w-full max-w-7xl">
        <HomepageSectionHeader
          eyebrow="Just In"
          title="New Arrivals"
          description="Explore the latest products added to Niirola."
          href="/shop?sort=newest"
          linkLabel="View All"
        />

        <ProductSection
          title="New Arrivals"
          products={data?.data ?? []}
          isLoading={isLoading}
          isError={isError}
          loadingCount={8}
          emptyMessage="No new arrivals found."
          showHeader={false}
        />
      </div>
    </section>
  );
}
