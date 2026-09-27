"use client";

import { useGetCategoriesQuery } from "@/store/api/categoryApi";

import FeaturedCategories from "./FeaturedCategories";

export default function FeaturedCategoriesContainer() {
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

  return <FeaturedCategories categories={featuredCategories} isLoading={isLoading} />;
}
