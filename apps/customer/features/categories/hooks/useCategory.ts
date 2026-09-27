import {
  useGetCategoriesQuery,
  useGetCategoryBySlugQuery,
} from "@/store/api/categoryApi";
import { useGetFilteredProductsQuery } from "@/store/api/productsApi";

export function useCategories() {
  const query = useGetCategoriesQuery();

  return {
    categories: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function useCategory(slug: string) {
  const categoryQuery = useGetCategoryBySlugQuery(slug);

  const productsQuery = useGetFilteredProductsQuery({
    category: slug,
  });

  return {
    category: categoryQuery.data,
    products: productsQuery.data?.data ?? [],

    isCategoryLoading: categoryQuery.isLoading,
    isCategoryError: categoryQuery.isError,

    isProductsLoading: productsQuery.isLoading,
    isProductsError: productsQuery.isError,

    refetchCategory: categoryQuery.refetch,
    refetchProducts: productsQuery.refetch,
  };
}