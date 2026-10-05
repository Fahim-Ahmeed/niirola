'use client';

import { useEffect, useRef, useState } from 'react';

import {
  useActivateCategoryMutation,
  useDeactivateCategoryMutation,
  useGetAdminCategoriesQuery,
  useReorderCategoriesMutation,
  useLazyGetAdminCategoriesQuery,
  useLazyGetAdminCategoryByIdQuery,
} from '../api/categoryApi';

import type {
  AdminCategory,
  CategoryStatus,
  GetAdminCategoriesParams,
} from '../types/category.types';

import type { SearchableSelectOption } from '@/components/SearchableSelect';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

const REORDER_LIMIT = 100;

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
   * REORDER STATE
   * ============================================================
   */

  const [isReorderMode, setIsReorderMode] = useState(false);

  const [reorderItems, setReorderItems] = useState<
    AdminCategory[]
  >([]);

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
   * REORDER QUERY
   * ============================================================
   */

  const [
    triggerReorderCategoriesQuery,
    {
      isFetching: isFetchingReorderCategories,
    },
  ] = useLazyGetAdminCategoriesQuery();

  /*
   * ============================================================
   * MUTATIONS
   * ============================================================
   */

  const [activateCategory, { isLoading: isActivating }] =
    useActivateCategoryMutation();

  const [deactivateCategory, { isLoading: isDeactivating }] =
    useDeactivateCategoryMutation();

  const [reorderCategories, { isLoading: isReordering }] =
    useReorderCategoriesMutation();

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

  /*
   * ============================================================
   * OPEN REORDER MODE
   * ============================================================
   *
   * Reordering requires ALL active category IDs because the
   * backend intentionally validates the complete active list.
   *
   * Therefore we never reorder only the current paginated page.
   * ============================================================
   */

  const handleOpenReorder = async () => {
    try {
      const response = await triggerReorderCategoriesQuery({
        page: DEFAULT_PAGE,
        limit: REORDER_LIMIT,
        status: 'active',
      }).unwrap();

      const total =
        response.pagination?.total ??
        response.data?.length ??
        0;

      const loadedCount =
        response.data?.length ?? 0;

      /*
       * Safety guard:
       *
       * Backend requires every active category ID.
       * Never allow a partial list to be submitted.
       */
      if (total > loadedCount) {
        throw new Error(
          'REORDER_LIST_INCOMPLETE',
        );
      }

      setReorderItems(response.data ?? []);
      setIsReorderMode(true);
    } catch {
      setReorderItems([]);
      setIsReorderMode(false);

      throw new Error(
        'Unable to load all active categories for reordering.',
      );
    }
  };

  /*
   * ============================================================
   * CLOSE REORDER MODE
   * ============================================================
   */

  const handleCloseReorder = () => {
    setIsReorderMode(false);
    setReorderItems([]);
  };

  /*
   * ============================================================
   * UPDATE LOCAL REORDER
   * ============================================================
   *
   * Drag & drop UI uses this to update the temporary order.
   * Nothing is saved to backend here.
   * ============================================================
   */

  const handleReorderItemsChange = (
    nextItems: AdminCategory[],
  ) => {
    setReorderItems(nextItems);
  };

  /*
   * ============================================================
   * SAVE REORDER
   * ============================================================
   */

  const handleReorder = async (
    orderedIds?: string[],
  ) => {
    const ids =
      orderedIds ??
      reorderItems.map(
        (category) => category._id,
      );

    const response =
      await reorderCategories({
        orderedIds: ids,
      }).unwrap();

    /*
     * Refresh the normal paginated list after successful save.
     */
    await refetch();

    setIsReorderMode(false);
    setReorderItems([]);

    return response;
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
    isReordering,

    isMutating:
      isActivating ||
      isDeactivating ||
      isReordering,

    /*
     * Reorder state.
     */
    isReorderMode,
    reorderItems,
    isFetchingReorderCategories,

    /*
     * Normal category actions.
     */
    handleSearch,
    handleStatusChange,
    handlePageChange,
    handleLimitChange,

    handleActivate,
    handleDeactivate,

    /*
     * Reorder actions.
     */
    handleOpenReorder,
    handleCloseReorder,
    handleReorderItemsChange,
    handleReorder,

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
   */

  const selectedRequestVersionRef = useRef(0);

  /*
   * ============================================================
   * LOAD SELECTED CATEGORIES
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
            async (
              categoryId,
            ): Promise<SearchableSelectOption | null> => {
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
                        description:
                          category.slug,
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
            (
              option,
            ): option is SearchableSelectOption =>
              option !== null,
          );

        setSelectedOptions(
          nextSelectedOptions,
        );
      } catch {
        /*
         * Keep existing selected options if request fails.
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
            (response.data ?? []).map(
              (category) => ({
                value: category._id,
                label: category.name,
                description:
                  category.slug ||
                  undefined,
              }),
            );

          setOptions(nextOptions);

          setHasMore(
            DEFAULT_PAGE <
              (response.pagination
                ?.totalPages ?? 1),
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
          (response.data ?? []).map(
            (category) => ({
              value: category._id,
              label: category.name,
              description:
                category.slug ||
                undefined,
            }),
          );

        setOptions(
          (currentOptions) => {
            const existingIds =
              new Set(
                currentOptions.map(
                  (option) =>
                    option.value,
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
          },
        );

        setPage(nextPage);

        setHasMore(
          nextPage <
            (response.pagination
              ?.totalPages ??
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
    options,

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