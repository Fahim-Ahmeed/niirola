"use client";
import BundleCard from "@/features/bundles/components/BundleCard";
import { useGetBundlesQuery } from "@/features/bundles/api/bundleApi";
import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";
import type { StorefrontHomepageSection } from "@/providers/StorefrontSettingsProvider";

interface FeaturedBundlesProps {
  section?: StorefrontHomepageSection;
}

export default function FeaturedBundles({ section }: FeaturedBundlesProps) {
  const { data, isLoading, isError } = useGetBundlesQuery();

  const bundles = data?.data?.bundles ?? [];
  const visibleBundles = bundles.slice(0, 4);

  const content = section?.content;
  const appearance = section?.appearance;
  const typography = section?.typography;

  const eyebrow = content?.subHeading || "Special Offers";
  const title = content?.heading || "Shop Our Bundles";
  const description = content?.description || "Save more with carefully curated product bundles.";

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

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden" style={surfaceStyle}>
          <div className="px-4 py-8 sm:px-6 md:py-10 lg:px-8">
            <HomepageSectionHeader
              eyebrow={eyebrow}
              title={title}
              description={description}
              href="/bundles"
              linkLabel="Explore All"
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
                <p
                  className="text-sm"
                  style={{
                    color: appearance?.textColor || "#64766A",
                  }}
                >
                  Failed to load bundles.
                </p>
              </div>
            )}

            {!isLoading && !isError && visibleBundles.length === 0 && (
              <div className="flex min-h-[180px] items-center justify-center">
                <p
                  className="text-sm"
                  style={{
                    color: appearance?.textColor || "#64766A",
                  }}
                >
                  No bundles available.
                </p>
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
        </div>
      </div>
    </section>
  );
}
