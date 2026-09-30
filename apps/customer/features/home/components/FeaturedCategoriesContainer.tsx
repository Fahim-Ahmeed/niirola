"use client";

import type { StorefrontHomepageSection } from "@/providers/StorefrontSettingsProvider";
import { useGetCategoriesQuery } from "@/store/api/categoryApi";

import FeaturedCategories from "./FeaturedCategories";

interface FeaturedCategoriesContainerProps {
  section?: StorefrontHomepageSection;
}

export default function FeaturedCategoriesContainer({ section }: FeaturedCategoriesContainerProps) {
  const { data: categories = [], isLoading, isError } = useGetCategoriesQuery();

  if (isError) {
    return null;
  }

  const featuredCategories = categories.slice(0, 6).map((category) => ({
    _id: category._id,
    name: category.name,
    slug: category.slug,
    image: category.image?.url,
  }));

  return (
    <FeaturedCategories categories={featuredCategories} isLoading={isLoading} section={section} />
  );
}
