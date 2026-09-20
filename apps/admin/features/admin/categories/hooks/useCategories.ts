'use client';

import { useState } from 'react';

import {
  useActivateCategoryMutation,
  useDeactivateCategoryMutation,
  useGetAdminCategoriesQuery,
} from '../api/categoryApi';

import type { CategoryStatus, GetAdminCategoriesParams } from '../types/category.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export function useCategories() {
  /*
   * ============================================================
   * FILTER STATE
   * ============================================================
   */

  const [page, setPage] = useState(DEFAULT_PAGE);

  const [limit, setLimit] = useState(DEFAULT_LIMIT);

  const [search, setSearch] = useState('');

  const [status, setStatus] = useState<CategoryStatus>('all');

  /*
   * ============================================================
   * ADMIN CATEGORY QUERY
   * ============================================================
   */

  const queryParams: GetAdminCategoriesParams = {
    page,
    limit,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(status !== 'all' ? { status } : {}),
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminCategoriesQuery(queryParams);

  /*
   * ============================================================
   * MUTATIONS
   * ============================================================
   */

  const [activateCategory, { isLoading: isActivating }] = useActivateCategoryMutation();

  const [deactivateCategory, { isLoading: isDeactivating }] = useDeactivateCategoryMutation();

  /*
   * ============================================================
   * DERIVED DATA
   * ============================================================
   */

  const categories = data?.data ?? [];

  const pagination = data?.pagination ?? {
    page,
    limit,
    total: 0,
    totalPages: 0,
  };

  /*
   * ============================================================
   * SEARCH
   * ============================================================
   */

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(DEFAULT_PAGE);
  };

  /*
   * ============================================================
   * STATUS FILTER
   * ============================================================
   */

  const handleStatusChange = (value: CategoryStatus) => {
    setStatus(value);
    setPage(DEFAULT_PAGE);
  };

  /*
   * ============================================================
   * PAGINATION
   * ============================================================
   */

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || (pagination.totalPages > 0 && nextPage > pagination.totalPages)) {
      return;
    }

    setPage(nextPage);
  };

  /*
   * ============================================================
   * PAGE SIZE
   * ============================================================
   */

  const handleLimitChange = (nextLimit: number) => {
    setLimit(nextLimit);
    setPage(DEFAULT_PAGE);
  };

  /*
   * ============================================================
   * ACTIVATE
   * ============================================================
   */

  const handleActivate = async (categoryId: string) => {
    return activateCategory(categoryId).unwrap();
  };

  /*
   * ============================================================
   * DEACTIVATE
   * ============================================================
   */

  const handleDeactivate = async (categoryId: string) => {
    return deactivateCategory(categoryId).unwrap();
  };

  /*
   * ============================================================
   * RETURN
   * ============================================================
   */

  return {
    categories,

    pagination,

    page,
    limit,
    search,
    status,

    isLoading,
    isFetching,
    isError,
    error,

    isActivating,
    isDeactivating,

    isMutating: isActivating || isDeactivating,

    handleSearch,
    handleStatusChange,
    handlePageChange,
    handleLimitChange,

    handleActivate,
    handleDeactivate,

    refetch,
  };
}
