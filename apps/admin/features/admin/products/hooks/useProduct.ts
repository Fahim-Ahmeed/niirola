'use client';

import { useGetProductByIdQuery } from '../api/product.api';

export default function useProduct(id?: string) {
  const {
    data: product,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetProductByIdQuery(id as string, {
    skip: !id,
  });

  return {
    product,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
}
