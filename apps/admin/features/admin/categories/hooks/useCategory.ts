'use client';

import { useGetCategoryByIdQuery } from '../api/categoryApi';

export const useCategory = (id?: string) => {
  const {
    data: category,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetCategoryByIdQuery(id as string, {
    skip: !id,
  });

  return {
    category,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
};
