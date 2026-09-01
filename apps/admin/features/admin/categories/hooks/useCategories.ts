'use client';

import { useGetCategoriesQuery } from '../api/categoryApi';

export const useCategories = () => {
  const {
    data: categories = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetCategoriesQuery();

  return {
    categories,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
};
