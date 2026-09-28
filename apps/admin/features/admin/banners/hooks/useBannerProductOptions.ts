
'use client';

import { useMemo } from 'react';

import {
  useGetAdminProductsQuery,
  useGetProductByIdQuery,
} from '../../products/api/product.api';

import type {
  AdminProductSortBy,
  AdminProductsQuery,
} from '../../products/types/product.types';

import type { SearchableSelectOption } from '../../../../components/SearchableSelect';

interface UseBannerProductOptionsParams {
  search: string;
  selectedId?: string;
  selectedIds?: string[];
}

const PRODUCT_SORT_BY: AdminProductSortBy = 'name';

export default function useBannerProductOptions({
  search,
  selectedId,
  selectedIds = [],
}: UseBannerProductOptionsParams) {
  const queryParams: AdminProductsQuery = {
    status: 'active',
    search: search.trim() || undefined,
    sortBy: PRODUCT_SORT_BY,
    sortOrder: 'asc',
    page: 1,
    limit: 20,
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAdminProductsQuery(queryParams);

  /*
   * ------------------------------------------------------------
   * SINGLE SELECT
   * ------------------------------------------------------------
   *
   * Existing behavior is preserved.
   */

  const {
    data: selectedProduct,
    isLoading: isSelectedProductLoading,
    isFetching: isSelectedProductFetching,
  } = useGetProductByIdQuery(selectedId as string, {
    skip: !selectedId,
  });

  /*
   * ------------------------------------------------------------
   * OPTIONS
   * ------------------------------------------------------------
   */

  const options = useMemo<SearchableSelectOption[]>(() => {
    const list = (data?.products ?? []).map((product) => ({
      value: product._id,
      label: product.name,
      description: product.slug,
    }));

    /*
     * Keep the currently selected single product visible
     * even when it is outside the current search result.
     */

    if (
      selectedProduct &&
      !list.some(
        (option) => option.value === selectedProduct._id,
      )
    ) {
      list.unshift({
        value: selectedProduct._id,
        label: selectedProduct.name,
        description: selectedProduct.slug,
      });
    }

    return list;
  }, [data?.products, selectedProduct]);

  return {
    options,
    isLoading:
      isLoading || isSelectedProductLoading,
    isFetching:
      isFetching || isSelectedProductFetching,
    isError,
    refetch,
    hasMore:
      data?.pagination.hasNextPage ?? false,
    selectedIds,
  };
}
