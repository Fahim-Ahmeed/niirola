"use client";

import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";
import ProductSection from "@/features/products/components/ProductSection";
import type { StorefrontHomepageSection } from "@/providers/StorefrontSettingsProvider";
import { useGetProductsQuery } from "@/store/api/productsApi";

interface FeaturedProductsProps {
  section?: StorefrontHomepageSection;
}

export default function FeaturedProducts({ section }: FeaturedProductsProps) {
  const { data, isLoading, isError } = useGetProductsQuery({
    page: 1,
    limit: 8,
  });

  const content = section?.content;
  const appearance = section?.appearance;
  const typography = section?.typography;

  const heading = content?.heading || "Featured Products";
  const subHeading = content?.subHeading || "Featured";
  const description = content?.description || "Discover some of our products selected for you.";

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="overflow-hidden"
          style={{
            backgroundColor: appearance?.backgroundColor,
            borderColor: appearance?.borderColor,
            borderWidth:
              appearance?.borderWidth !== undefined ? `${appearance.borderWidth}px` : undefined,
            borderStyle:
              appearance?.borderWidth !== undefined && appearance.borderWidth > 0
                ? "solid"
                : undefined,
            borderRadius:
              appearance?.borderRadius !== undefined ? `${appearance.borderRadius}px` : undefined,
            color: appearance?.textColor,
          }}
        >
          <div className="py-8 md:py-10">
            <HomepageSectionHeader
              eyebrow={subHeading}
              title={heading}
              description={description}
              href="/shop"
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

            <ProductSection
              title={heading}
              containerized={false}
              products={data?.data ?? []}
              isLoading={isLoading}
              isError={isError}
              loadingCount={8}
              emptyMessage="No featured products found."
              showHeader={false}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
