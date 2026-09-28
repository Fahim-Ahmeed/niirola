"use client";

import BundleCard from "@/features/bundles/components/BundleCard";
import { useGetBundlesQuery } from "@/features/bundles/api/bundleApi";
import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";

export default function FeaturedBundles() {
  const { data, isLoading, isError } = useGetBundlesQuery();

  const bundles = data?.data?.bundles ?? [];
  const visibleBundles = bundles.slice(0, 4);

  return (
    <section className="px-4 py-10">
      <div className="mx-auto w-full max-w-7xl">
        <HomepageSectionHeader
          eyebrow="Special Offers"
          title="Shop Our Bundles"
          description="Save more with carefully curated product bundles."
          href="/bundles"
          linkLabel="Explore All"
        />

        {isLoading && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="
                  overflow-hidden
                  rounded-2xl
                  border
                  border-[#E8ECE8]
                  bg-white
                "
              >
                <div className="aspect-square animate-pulse bg-[var(--color-accent)]" />

                <div className="space-y-3 p-4">
                  <div className="mx-auto h-4 w-3/4 animate-pulse rounded bg-[var(--color-accent)]" />
                  <div className="mx-auto h-3 w-1/2 animate-pulse rounded bg-[var(--color-accent)]" />
                  <div className="mx-auto h-5 w-1/3 animate-pulse rounded bg-[var(--color-accent)]" />
                  <div className="h-10 animate-pulse rounded-xl bg-[var(--color-accent)]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div className="flex min-h-[180px] items-center justify-center">
            <p className="text-sm text-[#64766A]">Failed to load bundles.</p>
          </div>
        )}

        {!isLoading && !isError && visibleBundles.length === 0 && (
          <div className="flex min-h-[180px] items-center justify-center">
            <p className="text-sm text-[#64766A]">No bundles available.</p>
          </div>
        )}

        {!isLoading && !isError && visibleBundles.length > 0 && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {visibleBundles.map((bundle) => (
              <BundleCard key={bundle._id} bundle={bundle} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
