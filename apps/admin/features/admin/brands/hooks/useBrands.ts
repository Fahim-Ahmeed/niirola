'use client';

import { useEffect, useState } from 'react';

import {
  useActivateBrandMutation,
  useDeactivateBrandMutation,
  useGetAdminBrandsQuery,
} from '../api/brandApi';

import type { BrandStatus, GetAdminBrandsParams } from '../types/brand.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const DEFAULT_STATUS: BrandStatus = 'all';

export function useBrands() {
  /*
   * ============================================================
   * FILTER STATE
   * ============================================================
   */

  const [page, setPageState] = useState(DEFAULT_PAGE);
  const [limit, setLimitState] = useState(DEFAULT_LIMIT);
  const [status, setStatusState] = useState<BrandStatus>(DEFAULT_STATUS);
  const [search, setSearchState] = useState('');

  /*
   * ============================================================
   * SEARCH DEBOUNCE
   * ============================================================
   */

  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search]);

  /*
   * ============================================================
   * QUERY
   * ============================================================
   */

  const queryParams: GetAdminBrandsParams = {
    page,
    limit,
    search: debouncedSearch || undefined,
    status,
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminBrandsQuery(queryParams);

  /*
   * ============================================================
   * MUTATIONS
   * ============================================================
   */

  const [activateBrand, activateState] = useActivateBrandMutation();

  const [deactivateBrand, deactivateState] = useDeactivateBrandMutation();

  /*
   * ============================================================
   * FILTER HANDLERS
   * ============================================================
   */

  const setSearch = (value: string) => {
    setSearchState(value);
    setPageState(DEFAULT_PAGE);
  };

  const setStatus = (value: BrandStatus) => {
    setStatusState(value);
    setPageState(DEFAULT_PAGE);
  };

  const setLimit = (value: number) => {
    setLimitState(value);
    setPageState(DEFAULT_PAGE);
  };

  const setPage = (value: number) => {
    const totalPages = data?.pagination.totalPages ?? 1;

    const safePage = Math.min(Math.max(value, DEFAULT_PAGE), Math.max(totalPages, DEFAULT_PAGE));

    setPageState(safePage);
  };

  /*
   * ============================================================
   * MUTATION HANDLERS
   * ============================================================
   */

  const handleActivateBrand = async (brandId: string) => {
    return activateBrand(brandId).unwrap();
  };

  const handleDeactivateBrand = async (brandId: string) => {
    return deactivateBrand(brandId).unwrap();
  };

  /*
   * ============================================================
   * PAGINATION
   * ============================================================
   */

  const pagination = data?.pagination ?? {
    page,
    limit,
    total: 0,
    totalPages: 0,
  };

  /*
   * ============================================================
   * RETURN
   * ============================================================
   */

  return {
    /*
     * Data
     */
    brands: data?.data ?? [],
    pagination,

    /*
     * Filters
     */
    search,
    status,
    limit,
    page,

    setSearch,
    setStatus,
    setLimit,
    setPage,

    /*
     * Query
     */
    isLoading,
    isFetching,
    isError,
    error,
    refetch,

    /*
     * Mutations
     */
    activateBrand: handleActivateBrand,
    deactivateBrand: handleDeactivateBrand,

    isActivating: activateState.isLoading,
    isDeactivating: deactivateState.isLoading,

    isMutating: activateState.isLoading || deactivateState.isLoading,
  };
}
