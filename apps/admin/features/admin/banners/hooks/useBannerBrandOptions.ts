'use client';

import { useMemo } from 'react';

import {
  useGetAdminBrandsQuery,
  useGetAdminBrandByIdQuery,
} from '../../brands/api/brandApi';

import type {
  GetAdminBrandsParams,
} from '../../brands/types/brand.types';

import type { SearchableSelectOption } from '../../../../components/SearchableSelect';

interface UseBannerBrandOptionsParams {
  search: string;
  selectedId?: string;
  selectedIds?: string[];
}

export default function useBannerBrandOptions({
  search,
  selectedId,
   selectedIds = [],
}: UseBannerBrandOptionsParams) {
  const queryParams: GetAdminBrandsParams = {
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
  } = useGetAdminBrandsQuery(queryParams);

  const {
    data: selectedBrand,
    isLoading: isSelectedBrandLoading,
    isFetching: isSelectedBrandFetching,
  } = useGetAdminBrandByIdQuery(selectedId as string, {
    skip: !selectedId,
  });

  const options = useMemo<SearchableSelectOption[]>(() => {
    const list = (data?.data ?? []).map((brand) => ({
      value: brand._id,
      label: brand.name,
      description: brand.slug,
    }));

    if (
      selectedBrand &&
      !list.some(
        (option) => option.value === selectedBrand._id,
      )
    ) {
      list.unshift({
        value: selectedBrand._id,
        label: selectedBrand.name,
        description: selectedBrand.slug,
      });
    }

    return list;
  }, [data?.data, selectedBrand]);

  return {
    options,
    isLoading: isLoading || isSelectedBrandLoading,
    isFetching: isFetching || isSelectedBrandFetching,
    isError,
    refetch,
    selectedIds,
    hasMore:
      (data?.pagination?.page ?? 0) <
      (data?.pagination?.totalPages ?? 0),
  };
}