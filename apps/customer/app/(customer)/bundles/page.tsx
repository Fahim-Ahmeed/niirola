"use client";

import BundleCard from "@/features/bundles/components/BundleCard";
import { useGetBundlesQuery } from "@/features/bundles/api/bundleApi";

export default function BundlesPage() {
  const { data, isLoading, isError } = useGetBundlesQuery();

  const bundles = data?.data?.bundles ?? [];

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (isLoading) {
    return (
      <section className="container mx-auto px-4 py-10">
        <header className="mb-8">
          <div className="h-9 w-40 animate-pulse rounded bg-gray-200" />

          <div className="mt-3 h-4 w-72 animate-pulse rounded bg-gray-200" />
        </header>

        <div
          className="
            grid
            grid-cols-2
            gap-x-4
            gap-y-8
            sm:grid-cols-3
            lg:grid-cols-4
          "
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-xl">
              <div className="aspect-[3/4] animate-pulse bg-gray-200" />

              <div className="space-y-2 p-3">
                <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />

                <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  if (isError) {
    return (
      <section className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-2xl font-semibold">Unable to load bundles</h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            We couldn&apos;t load the available bundles right now. Please try again later.
          </p>
        </div>
      </section>
    );
  }

  /*
   * ============================================================
   * EMPTY
   * ============================================================
   */

  if (bundles.length === 0) {
    return (
      <section className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-2xl font-semibold">No bundles available</h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            There are no bundles available at the moment. Please check back later.
          </p>
        </div>
      </section>
    );
  }

  /*
   * ============================================================
   * BUNDLES
   * ============================================================
   */

  return (
    <section className="container mx-auto px-4 py-10">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Bundles</h1>

        <p className="mt-2 text-sm text-gray-600">
          Get more value with our carefully curated beauty bundles.
        </p>
      </header>

      {/* Bundle Grid */}
      <div
        className="
          grid
          grid-cols-2
          gap-x-4
          gap-y-8
          sm:grid-cols-3
          lg:grid-cols-4
        "
      >
        {bundles.map((bundle) => (
          <BundleCard key={bundle._id} bundle={bundle} />
        ))}
      </div>
    </section>
  );
}
