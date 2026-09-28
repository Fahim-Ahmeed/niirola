"use client";

import Image from "next/image";
import Link from "next/link";

import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";
import { useGetBrandsQuery } from "@/store/api/brandApi";

export default function FeaturedBrands() {
  const { data: brands = [], isLoading, isError } = useGetBrandsQuery();

  const visibleBrands = brands.slice(0, 8);

  return (
    <section className="px-4 py-10">
      <div className="mx-auto w-full max-w-7xl">
        <HomepageSectionHeader
          eyebrow="Our Brands"
          title="Shop by Brand"
          description="Explore products from the brands you love."
          href="/brands"
          linkLabel="View All"
        />

        {isLoading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-xl bg-[var(--color-accent)]" />
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div className="flex min-h-[120px] items-center justify-center">
            <p className="text-sm text-[#64766A]">Failed to load brands.</p>
          </div>
        )}

        {!isLoading && !isError && visibleBrands.length === 0 && (
          <div className="flex min-h-[120px] items-center justify-center">
            <p className="text-sm text-[#64766A]">No brands available.</p>
          </div>
        )}

        {!isLoading && !isError && visibleBrands.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {visibleBrands.map((brand) => (
              <Link
                key={brand._id}
                href={`/brands/${brand.slug}`}
                className="
                  group
                  flex
                  h-24
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[#E5EAE7]
                  bg-white
                  px-4
                  transition
                  hover:-translate-y-0.5
                  hover:border-[var(--color-primary)]/30
                  hover:shadow-sm
                "
              >
                {brand.logo?.url ? (
                  <Image
                    src={brand.logo.url}
                    alt={brand.logo.alt || `${brand.name} logo`}
                    width={140}
                    height={60}
                    className="
                      max-h-14
                      w-auto
                      max-w-[140px]
                      object-contain
                      transition
                      duration-200
                      group-hover:scale-105
                    "
                  />
                ) : (
                  <span className="text-center text-sm font-medium text-[var(--color-text)] transition group-hover:text-[var(--color-primary)]">
                    {brand.name}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
