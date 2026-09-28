'use client';

import { useMemo } from 'react';

import {
  useGetAdminCategoriesQuery,
  useGetAdminCategoryByIdQuery,
} from '../../categories/api/categoryApi';
import type {
  GetAdminCategoriesParams,
} from '../../categories/types/category.types';

import type { SearchableSelectOption } from '../../../../components/SearchableSelect';

interface UseBannerCategoryOptionsParams {
  search: string;
  selectedId?: string;
  selectedIds?: string[];
}

export default function useBannerCategoryOptions({
  search,
  selectedId,
  selectedIds = [],
}: UseBannerCategoryOptionsParams) {
  const queryParams: GetAdminCategoriesParams = {
    status: 'active',
    search: search.trim() || undefined,
    page: 1,
    limit: 20,
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAdminCategoriesQuery(queryParams);

  const {
    data: selectedCategory,
    isLoading: isSelectedCategoryLoading,
    isFetching: isSelectedCategoryFetching,
  } = useGetAdminCategoryByIdQuery(selectedId as string, {
    skip: !selectedId,
  });

  const options = useMemo<SearchableSelectOption[]>(() => {
    const list = (data?.data ?? []).map((category) => ({
      value: category._id,
      label: category.name,
      description: category.slug,
    }));

    if (
      selectedCategory &&
      !list.some((option) => option.value === selectedCategory._id)
    ) {
      list.unshift({
        value: selectedCategory._id,
        label: selectedCategory.name,
        description: selectedCategory.slug,
      });
    }

    return list;
  }, [data?.data, selectedCategory]);

 return {
  options,
  isLoading: isLoading || isSelectedCategoryLoading,
  isFetching: isFetching || isSelectedCategoryFetching,
  isError,
  refetch,
  hasMore:
    (data?.pagination?.page ?? 0) <
    (data?.pagination?.totalPages ?? 0),
  selectedIds,
};
}