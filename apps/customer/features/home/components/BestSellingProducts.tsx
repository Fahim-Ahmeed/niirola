"use client";

import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";
import ProductSection from "@/features/products/components/ProductSection";
import { useGetProductsQuery } from "@/store/api/productsApi";
import type { StorefrontHomepageSection } from "@/providers/StorefrontSettingsProvider";

interface BestSellingProductsProps {
  section?: StorefrontHomepageSection;
}

export default function BestSellingProducts({ section }: BestSellingProductsProps) {
  const { data, isLoading, isError } = useGetProductsQuery({
    sort: "best_selling",
    page: 1,
    limit: 8,
  });

  const content = section?.content;
  const appearance = section?.appearance;
  const typography = section?.typography;

  const eyebrow = content?.subHeading || "Popular Picks";
  const title = content?.heading || "Best Sellers";
  const description = content?.description || "Discover products loved by our customers.";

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
          <div className="py-8 md:py-10">
            <HomepageSectionHeader
              eyebrow={eyebrow}
              title={title}
              description={description}
              href="/shop?sort=best_selling"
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
              containerized={false}
              title={title}
              products={data?.data ?? []}
              isLoading={isLoading}
              isError={isError}
              loadingCount={8}
              emptyMessage="No best selling products found."
              showHeader={false}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
