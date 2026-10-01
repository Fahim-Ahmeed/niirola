'use client';

import { useEffect, useRef, useState } from 'react';

import {
  useActivateCategoryMutation,
  useDeactivateCategoryMutation,
  useGetAdminCategoriesQuery,
  useLazyGetAdminCategoriesQuery,
  useLazyGetAdminCategoryByIdQuery,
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
 * Supports:
 *
 * - Multiple selected categories
 * - Server-side search
 * - Pagination / load more
 * - Edit mode selected categories
 * - Selected categories outside current page
 * - Dynamic number of selected categories
 *
 * The existing SearchableSelect remains single-value.
 * ProductForm will use it as a picker and maintain the
 * selected category IDs separately.
 * ============================================================
 */

export function useCategoryOptions(
  selectedCategoryIds: string[] = [],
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
   * Prevents stale search/load-more requests from updating
   * state after the search value has already changed.
   * ============================================================
   */

  const requestVersionRef = useRef(0);

  /*
   * ============================================================
   * CATEGORY LIST QUERY
   * ============================================================
   */

  const [
    triggerCategoriesQuery,
    {
      isFetching: isCategoriesFetching,
      isError,
      error,
    },
  ] = useLazyGetAdminCategoriesQuery();

  /*
   * ============================================================
   * SELECTED CATEGORY QUERY
   * ============================================================
   *
   * This is a lazy query so we can dynamically fetch any number
   * of selected categories.
   * ============================================================
   */

  const [
    triggerCategoryById,
    {
      isFetching: isSelectedCategoryFetching,
    },
  ] = useLazyGetAdminCategoryByIdQuery();

  /*
   * ============================================================
   * SELECTED OPTIONS
   * ============================================================
   */

  const [selectedOptions, setSelectedOptions] = useState<
    SearchableSelectOption[]
  >([]);

  /*
   * ============================================================
   * SELECTED CATEGORY REQUEST VERSION
   * ============================================================
   *
   * Prevents an older edit-mode request from overwriting the
   * latest selected category state.
   * ============================================================
   */

  const selectedRequestVersionRef = useRef(0);

  /*
   * ============================================================
   * LOAD SELECTED CATEGORIES
   * ============================================================
   *
   * Important:
   *
   * The selected category may not exist in the current first
   * page or search results.
   *
   * Therefore each selected category is fetched independently.
   * ============================================================
   */

  useEffect(() => {
    const currentVersion =
      ++selectedRequestVersionRef.current;

    const loadSelectedCategories = async () => {
      if (selectedCategoryIds.length === 0) {
        setSelectedOptions([]);
        return;
      }

      try {
       const results: Array<
  SearchableSelectOption | null
> = await Promise.all(
  selectedCategoryIds.map(
    async (categoryId): Promise<
      SearchableSelectOption | null
    > => {
      try {
        const category =
          await triggerCategoryById(
            categoryId,
          ).unwrap();

        const option: SearchableSelectOption = {
          value: category._id,
          label: category.name,
          ...(category.slug
            ? {
                description: category.slug,
              }
            : {}),
        };

        return option;
      } catch {
        return null;
      }
    },
  ),
);

if (
  currentVersion !==
  selectedRequestVersionRef.current
) {
  return;
}

const nextSelectedOptions =
  results.filter(
    (option) => option !== null,
  ) as SearchableSelectOption[];

setSelectedOptions(nextSelectedOptions);
      } catch {
        /*
         * Keep the existing selected options if the request
         * fails unexpectedly.
         */
      }
    };

    void loadSelectedCategories();
  }, [
    selectedCategoryIds,
    triggerCategoryById,
  ]);

  /*
   * ============================================================
   * FETCH FIRST PAGE
   * ============================================================
   */

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const currentVersion =
        requestVersionRef.current;

      const currentSearch = search.trim();

      const loadFirstPage = async () => {
        try {
          const response =
            await triggerCategoriesQuery({
              page: DEFAULT_PAGE,
              limit: DEFAULT_LIMIT,
              ...(currentSearch
                ? {
                    search: currentSearch,
                  }
                : {}),
              status: 'all',
            }).unwrap();

          /*
           * Ignore stale request.
           */
          if (
            currentVersion !==
            requestVersionRef.current
          ) {
            return;
          }

          const nextOptions: SearchableSelectOption[] =
            (response.data ?? []).map((category) => ({
              value: category._id,
              label: category.name,
              description:
                category.slug || undefined,
            }));

          setOptions(nextOptions);

          setHasMore(
            DEFAULT_PAGE <
              (response.pagination?.totalPages ?? 1),
          );
        } catch {
          /*
           * RTK Query exposes the error through its state.
           */
        }
      };

      void loadFirstPage();
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    search,
    triggerCategoriesQuery,
  ]);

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
     * Clear previous search results immediately.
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
    if (
      isCategoriesFetching ||
      !hasMore
    ) {
      return;
    }

    const nextPage = page + 1;

    const currentVersion =
      requestVersionRef.current;

    const currentSearch = search.trim();

    const loadNextPage = async () => {
      try {
        const response =
          await triggerCategoriesQuery({
            page: nextPage,
            limit: DEFAULT_LIMIT,
            ...(currentSearch
              ? {
                  search: currentSearch,
                }
              : {}),
            status: 'all',
          }).unwrap();

        /*
         * Ignore stale request.
         */
        if (
          currentVersion !==
          requestVersionRef.current
        ) {
          return;
        }

        const nextOptions: SearchableSelectOption[] =
          (response.data ?? []).map((category) => ({
            value: category._id,
            label: category.name,
            description:
              category.slug || undefined,
          }));

        setOptions((currentOptions) => {
          const existingIds = new Set(
            currentOptions.map(
              (option) => option.value,
            ),
          );

          const uniqueNextOptions =
            nextOptions.filter(
              (option) =>
                !existingIds.has(
                  option.value,
                ),
            );

          return [
            ...currentOptions,
            ...uniqueNextOptions,
          ];
        });

        setPage(nextPage);

        setHasMore(
          nextPage <
            (response.pagination?.totalPages ??
              nextPage),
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
   * LOADING STATES
   * ============================================================
   */

  const isInitialLoading =
    isCategoriesFetching &&
    options.length === 0;

  const isLoadingMore =
    isCategoriesFetching &&
    options.length > 0;

  /*
   * ============================================================
   * RETURN
   * ============================================================
   */

  return {
    /*
     * Searchable category options.
     */
    options,

    /*
     * All currently selected category options.
     *
     * ProductForm uses this to render selected category chips.
     */
    selectedOptions,

    search,
    setSearch: handleSearch,

    page,
    loadMore,
    hasMore,

    isLoading:
      isInitialLoading ||
      isSelectedCategoryFetching,

    isLoadingMore,

    isFetching:
      isCategoriesFetching ||
      isSelectedCategoryFetching,

    isError,
    error,
  };
}