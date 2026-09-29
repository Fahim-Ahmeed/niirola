'use client';

import { useEffect, useRef, useState } from 'react';

import {
  useActivateCategoryMutation,
  useDeactivateCategoryMutation,
  useGetAdminCategoriesQuery,
  useGetAdminCategoryByIdQuery,
  useLazyGetAdminCategoriesQuery,
} from '../api/categoryApi';

import type {
  CategoryStatus,
  GetAdminCategoriesParams,
} from '../types/category.types';

import type { SearchableSelectOption } from '@/components/SearchableSelect';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

/*
 * ============================================================
 * ADMIN CATEGORIES HOOK
 * ============================================================
 */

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
   * QUERY
   * ============================================================
   */

  const queryParams: GetAdminCategoriesParams = {
    page,
    limit,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(status !== 'all' ? { status } : {}),
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAdminCategoriesQuery(queryParams);

  /*
   * ============================================================
   * MUTATIONS
   * ============================================================
   */

  const [activateCategory, { isLoading: isActivating }] =
    useActivateCategoryMutation();

  const [deactivateCategory, { isLoading: isDeactivating }] =
    useDeactivateCategoryMutation();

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
   * STATUS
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
    if (
      nextPage < 1 ||
      (pagination.totalPages > 0 &&
        nextPage > pagination.totalPages)
    ) {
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

/*
 * ============================================================
 * PRODUCT FORM CATEGORY OPTIONS
 * ============================================================
 *
 * Server-side searchable + paginated categories.
 *
 * - Initial load: 10 categories
 * - Search: server-side
 * - Load more: next 10 categories
 * - Selected category: fetched separately for edit mode
 * - Supports categories outside the first page
 * ============================================================
 */

export function useCategoryOptions(
  selectedCategoryId = '',
) {
  /*
   * ============================================================
   * STATE
   * ============================================================
   */

  const [page, setPage] = useState(DEFAULT_PAGE);
  const [search, setSearch] = useState('');

  const [options, setOptions] = useState<
    SearchableSelectOption[]
  >([]);

  const [hasMore, setHasMore] = useState(false);

  /*
   * ============================================================
   * REQUEST VERSION
   * ============================================================
   *
   * Prevents an old search/load-more request from updating
   * state after the user has already changed the search.
   * ============================================================
   */

  const requestVersionRef = useRef(0);

  /*
   * ============================================================
   * LAZY CATEGORY QUERY
   * ============================================================
   */

  const [
    triggerCategoriesQuery,
    {
      isFetching,
      isError,
      error,
    },
  ] = useLazyGetAdminCategoriesQuery();

  /*
   * ============================================================
   * SELECTED CATEGORY
   * ============================================================
   *
   * Important for edit mode:
   *
   * The selected category may not exist in the first 10
   * categories, so fetch it independently.
   * ============================================================
   */

  const {
    data: selectedCategoryData,
    isLoading: isSelectedCategoryLoading,
  } = useGetAdminCategoryByIdQuery(
    selectedCategoryId,
    {
      skip: !selectedCategoryId,
    },
  );

  /*
   * ============================================================
   * FETCH FIRST PAGE
   * ============================================================
   */

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const currentVersion = requestVersionRef.current;
      const currentSearch = search.trim();

      const loadFirstPage = async () => {
        try {
          const response = await triggerCategoriesQuery({
            page: DEFAULT_PAGE,
            limit: DEFAULT_LIMIT,
            ...(currentSearch
              ? { search: currentSearch }
              : {}),
            status: 'all',
          }).unwrap();

          /*
           * Ignore stale request.
           */
          if (
            currentVersion !== requestVersionRef.current
          ) {
            return;
          }

          const nextOptions: SearchableSelectOption[] =
            (response.data ?? []).map((category) => ({
              value: category._id,
              label: category.name,
              description: category.slug,
            }));

          setOptions(nextOptions);

          setHasMore(
            DEFAULT_PAGE <
              (response.pagination?.totalPages ?? 1),
          );
        } catch {
          /*
           * RTK Query exposes the error through its state.
           * No additional local error handling is required.
           */
        }
      };

      void loadFirstPage();
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search, triggerCategoriesQuery]);

  /*
   * ============================================================
   * SEARCH
   * ============================================================
   */

  const handleSearch = (value: string) => {
    /*
     * Invalidate previous requests.
     */
    requestVersionRef.current += 1;

    setSearch(value);
    setPage(DEFAULT_PAGE);

    /*
     * Clear current results immediately so the selector does not
     * show results from the previous search while waiting.
     */
    setOptions([]);
    setHasMore(false);
  };

  /*
   * ============================================================
   * LOAD MORE
   * ============================================================
   */

  const loadMore = () => {
    if (isFetching || !hasMore) {
      return;
    }

    const nextPage = page + 1;
    const currentVersion = requestVersionRef.current;
    const currentSearch = search.trim();

    const loadNextPage = async () => {
      try {
        const response = await triggerCategoriesQuery({
          page: nextPage,
          limit: DEFAULT_LIMIT,
          ...(currentSearch
            ? { search: currentSearch }
            : {}),
          status: 'all',
        }).unwrap();

        /*
         * Ignore stale request.
         */
        if (
          currentVersion !== requestVersionRef.current
        ) {
          return;
        }

        const nextOptions: SearchableSelectOption[] =
          (response.data ?? []).map((category) => ({
            value: category._id,
            label: category.name,
            description: category.slug,
          }));

        setOptions((currentOptions) => {
          const existingIds = new Set(
            currentOptions.map((option) => option.value),
          );

          const uniqueNextOptions = nextOptions.filter(
            (option) => !existingIds.has(option.value),
          );

          return [
            ...currentOptions,
            ...uniqueNextOptions,
          ];
        });

        setPage(nextPage);

        setHasMore(
          nextPage <
            (response.pagination?.totalPages ?? nextPage),
        );
      } catch {
        /*
         * RTK Query exposes the error through its state.
         */
      }
    };

    void loadNextPage();
  };

  /*
   * ============================================================
   * SELECTED OPTION
   * ============================================================
   */


const selectedOption =
  selectedCategoryData &&
  selectedCategoryData._id === selectedCategoryId
    ? {
        value: selectedCategoryData._id,
        label: selectedCategoryData.name,
        description: selectedCategoryData.slug,
      }
    : undefined;
  /*
   * ============================================================
   * INITIAL LOADING
   * ============================================================
   */

  const isInitialLoading =
    isFetching &&
    options.length === 0;

  const isLoadingMore =
    isFetching &&
    options.length > 0;

  /*
   * ============================================================
   * RETURN
   * ============================================================
   */

  return {
    options,

    selectedOption,

    search,
    setSearch: handleSearch,

    page,
    loadMore,
    hasMore,

    isLoading:
      isInitialLoading ||
      isSelectedCategoryLoading,

    isLoadingMore,

    isFetching:
      isFetching ||
      isSelectedCategoryLoading,

    isError,
    error,
  };
}