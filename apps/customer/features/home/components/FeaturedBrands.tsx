"use client";

import Image from "next/image";
import Link from "next/link";

import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";
import type { StorefrontHomepageSection } from "@/providers/StorefrontSettingsProvider";
import { useGetBrandsQuery } from "@/store/api/brandApi";

interface FeaturedBrandsProps {
  section?: StorefrontHomepageSection;
}

export default function FeaturedBrands({ section }: FeaturedBrandsProps) {
  const { data: brands = [], isLoading, isError } = useGetBrandsQuery();

  const visibleBrands = brands.slice(0, 8);

  const content = section?.content;
  const appearance = section?.appearance;
  const typography = section?.typography;

  const eyebrow = content?.subHeading || "Our Brands";
  const title = content?.heading || "Shop by Brand";
  const description = content?.description || "Explore products from the brands you love.";

  const surfaceStyle: React.CSSProperties = {
    backgroundColor: appearance?.backgroundColor,
    borderColor: appearance?.borderColor,
    borderWidth: appearance?.borderWidth !== undefined ? `${appearance.borderWidth}px` : undefined,
    borderStyle:
      appearance?.borderWidth !== undefined && appearance.borderWidth > 0 ? "solid" : undefined,
    borderRadius:
      appearance?.borderRadius !== undefined ? `${appearance.borderRadius}px` : undefined,
    color: appearance?.textColor,
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: appearance?.backgroundColor ? undefined : "white",
    borderColor: appearance?.borderColor || "#E5EAE7",
  };

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden" style={surfaceStyle}>
          <div className="px-4 py-8 sm:px-6 md:py-10 lg:px-8">
            <HomepageSectionHeader
              eyebrow={eyebrow}
              title={title}
              description={description}
              href="/brands"
              linkLabel="View All"
              headingColor={appearance?.headingColor}
              eyebrowColor={appearance?.headingColor}
              descriptionColor={appearance?.textColor}
              headingSize={typography?.headingSize}
              headingWeight={typography?.headingWeight}
              headingAlign={typography?.headingAlign}
              subHeadingSize={typography?.subHeadingSize}
              subHeadingWeight={typography?.subHeadingWeight}
              bodySize={typography?.bodySize}
              bodyWeight={typography?.bodyWeight}
              bodyAlign={typography?.bodyAlign}
              lineHeight={typography?.lineHeight}
            />

            {isLoading && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-24 animate-pulse rounded-xl bg-[var(--color-accent)]"
                  />
                ))}
              </div>
            )}

            {!isLoading && isError && (
              <div className="flex min-h-[120px] items-center justify-center">
                <p
                  className="text-sm"
                  style={{
                    color: appearance?.textColor || "#64766A",
                  }}
                >
                  Failed to load brands.
                </p>
              </div>
            )}

            {!isLoading && !isError && visibleBrands.length === 0 && (
              <div className="flex min-h-[120px] items-center justify-center">
                <p
                  className="text-sm"
                  style={{
                    color: appearance?.textColor || "#64766A",
                  }}
                >
                  No brands available.
                </p>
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
                      px-4
                      transition
                      hover:-translate-y-0.5
                      hover:shadow-sm
                    "
                    style={cardStyle}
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
                      <span
                        className="text-center text-sm font-medium transition"
                        style={{
                          color: appearance?.textColor || "var(--color-text)",
                        }}
                      >
                        {brand.name}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
