"use client";

import Image from "next/image";
import Link from "next/link";

import HomepageSectionHeader from "@/components/home/HomepageSectionHeader";
import type { StorefrontHomepageSection } from "@/providers/StorefrontSettingsProvider";

interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

interface FeaturedCategoriesProps {
  categories: Category[];
  isLoading?: boolean;
  section?: StorefrontHomepageSection;
}

export default function FeaturedCategories({
  categories,
  isLoading = false,
  section,
}: FeaturedCategoriesProps) {
  const content = section?.content;
  const appearance = section?.appearance;
  const typography = section?.typography;

  const heading = content?.heading || "Shop by Category";
  const subHeading = content?.subHeading || "Explore";
  const description = content?.description || "Explore our beauty collections by category.";

  const sectionSurfaceStyle: React.CSSProperties = {
    backgroundColor: appearance?.backgroundColor,
    color: appearance?.textColor,
    borderColor: appearance?.borderColor,
    borderWidth: appearance?.borderWidth !== undefined ? `${appearance.borderWidth}px` : undefined,
    borderStyle:
      appearance?.borderWidth !== undefined && appearance.borderWidth > 0 ? "solid" : undefined,
    borderRadius:
      appearance?.borderRadius !== undefined ? `${appearance.borderRadius}px` : undefined,
  };

  if (isLoading) {
    return (
      <section className="py-8 md:py-12">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="overflow-hidden px-4 py-8 sm:px-6 md:py-10 lg:px-8"
            style={sectionSurfaceStyle}
          >
            <div className="mb-6 text-center">
              <div className="mx-auto h-3 w-20 animate-pulse rounded bg-[#E6EBE7]" />

              <div className="mx-auto mt-3 h-7 w-40 animate-pulse rounded bg-[#E6EBE7]" />

              <div className="mx-auto mt-3 h-3 w-64 animate-pulse rounded bg-[#E6EBE7]" />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-square animate-pulse rounded-2xl bg-[var(--color-background)]"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) {
    return null;
  }

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="overflow-hidden px-4 py-8 sm:px-6 md:py-10 lg:px-8"
          style={sectionSurfaceStyle}
        >
          <HomepageSectionHeader
            eyebrow={subHeading}
            title={heading}
            description={description}
            href="/categories"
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

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category._id}
                href={`/categories/${category.slug}`}
                className="
                  group
                  overflow-hidden
                  rounded-2xl
                  bg-[var(--color-background)]
                  transition-all
                  duration-250
                  hover:shadow-md
                "
              >
                <div className="relative aspect-square overflow-hidden">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="
                        (max-width: 640px) 50vw,
                        (max-width: 768px) 33vw,
                        (max-width: 1024px) 25vw,
                        16.67vw
                      "
                      className="
                        object-cover
                        transition-transform
                        duration-500
                        ease-out
                        group-hover:scale-105
                      "
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[var(--color-background)] px-3 text-center">
                      <span
                        className="text-sm font-medium"
                        style={{
                          color: appearance?.textColor || "var(--color-text)",
                        }}
                      >
                        {category.name}
                      </span>
                    </div>
                  )}
                </div>

                <div className="px-3 py-3 text-center">
                  <p
                    className="
                      text-sm
                      font-medium
                      transition-colors
                      duration-200
                      group-hover:text-[var(--color-primary)]
                    "
                    style={{
                      color: appearance?.textColor || "var(--color-text)",
                    }}
                  >
                    {category.name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
