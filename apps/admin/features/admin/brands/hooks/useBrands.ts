'use client';

import { useEffect, useMemo, useState } from 'react';

import {
  useActivateBrandMutation,
  useDeactivateBrandMutation,
  useGetAdminBrandByIdQuery,
  useGetAdminBrandsQuery,
  useLazyGetAdminBrandsQuery,
  useReorderBrandsMutation,
} from '../api/brandApi';

import type {
  AdminBrand,
  BrandStatus,
  GetAdminBrandsParams,
} from '../types/brand.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const DEFAULT_STATUS: BrandStatus = 'all';
const SEARCH_DEBOUNCE = 300;

/*
 * ============================================================
 * ADMIN BRAND LIST
 * ============================================================
 */

const REORDER_LIMIT = 100;

/*
 * ============================================================
 * ADMIN BRANDS HOOK
 * ============================================================
 */

export function useBrands() {
  /*
   * ============================================================
   * FILTER STATE
   * ============================================================
   */

  const [page, setPageState] =
    useState(DEFAULT_PAGE);

  const [limit, setLimitState] =
    useState(DEFAULT_LIMIT);

  const [status, setStatusState] =
    useState<BrandStatus>(DEFAULT_STATUS);

  const [search, setSearchState] =
    useState('');

  /*
   * ============================================================
   * REORDER STATE
   * ============================================================
   */

  const [isReorderMode, setIsReorderMode] =
    useState(false);

  const [reorderItems, setReorderItems] =
    useState<AdminBrand[]>([]);

  /*
   * ============================================================
   * SEARCH DEBOUNCE
   * ============================================================
   */

  const [debouncedSearch, setDebouncedSearch] =
    useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, SEARCH_DEBOUNCE);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search]);

  /*
   * ============================================================
   * NORMAL ADMIN LIST QUERY
   * ============================================================
   */

  const queryParams: GetAdminBrandsParams = {
    page,
    limit,
    search: debouncedSearch || undefined,
    status,
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAdminBrandsQuery(queryParams);

  /*
   * ============================================================
   * REORDER QUERY
   * ============================================================
   */

  const [
    triggerReorderBrandsQuery,
    {
      isFetching: isFetchingReorderBrands,
    },
  ] = useLazyGetAdminBrandsQuery();

  /*
   * ============================================================
   * MUTATIONS
   * ============================================================
   */

  const [activateBrand, activateState] =
    useActivateBrandMutation();

  const [deactivateBrand, deactivateState] =
    useDeactivateBrandMutation();

  const [reorderBrands, reorderState] =
    useReorderBrandsMutation();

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
    const totalPages =
      data?.pagination.totalPages ?? 1;

    const safePage = Math.min(
      Math.max(value, DEFAULT_PAGE),
      Math.max(
        totalPages,
        DEFAULT_PAGE,
      ),
    );

    setPageState(safePage);
  };

  /*
   * ============================================================
   * MUTATION HANDLERS
   * ============================================================
   */

  const handleActivateBrand = async (
    brandId: string,
  ) => {
    return activateBrand(brandId).unwrap();
  };

  const handleDeactivateBrand = async (
    brandId: string,
  ) => {
    return deactivateBrand(brandId).unwrap();
  };

  /*
   * ============================================================
   * OPEN REORDER MODE
   * ============================================================
   *
   * Reorder always loads ALL active brands.
   *
   * We intentionally do not use the currently paginated
   * admin list because saving a partial list would overwrite
   * the order of the remaining active brands.
   */

  const handleOpenReorder = async () => {
    try {
      const response =
        await triggerReorderBrandsQuery({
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
       * Never enter reorder mode if the API did not return
       * every active brand.
       */
      if (total > loadedCount) {
        throw new Error(
          'REORDER_LIST_INCOMPLETE',
        );
      }

      setReorderItems(
        response.data ?? [],
      );

      setIsReorderMode(true);
    } catch {
      setReorderItems([]);
      setIsReorderMode(false);

      throw new Error(
        'Unable to load all active brands for reordering.',
      );
    }
  };

  /*
   * ============================================================
   * CLOSE REORDER MODE
   * ============================================================
   */

  const handleCloseReorder = () => {
    /*
     * Discard local changes.
     */
    setIsReorderMode(false);
    setReorderItems([]);
  };

  /*
   * ============================================================
   * LOCAL REORDER UPDATE
   * ============================================================
   */

  const handleReorderItemsChange = (
    nextItems: AdminBrand[],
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
        (brand) => brand._id,
      );

    const response =
      await reorderBrands({
        orderedIds: ids,
      }).unwrap();

    /*
     * Refresh the normal admin list after successful
     * persistence.
     */
    await refetch();

    setIsReorderMode(false);
    setReorderItems([]);

    return response;
  };

  /*
   * ============================================================
   * PAGINATION
   * ============================================================
   */

  const pagination =
    data?.pagination ?? {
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
     * Normal list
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
     * Query state
     */
    isLoading,
    isFetching,
    isError,
    error,
    refetch,

    /*
     * Activation
     */
    activateBrand:
      handleActivateBrand,

    deactivateBrand:
      handleDeactivateBrand,

    isActivating:
      activateState.isLoading,

    isDeactivating:
      deactivateState.isLoading,

    /*
     * Reorder
     */
    isReorderMode,
    reorderItems,

    isFetchingReorderBrands,

    isReordering:
      reorderState.isLoading,

    handleOpenReorder,
    handleCloseReorder,
    handleReorderItemsChange,
    handleReorder,

    /*
     * General mutation state
     */
    isMutating:
      activateState.isLoading ||
      deactivateState.isLoading ||
      reorderState.isLoading,
  };
}

/*
 * ============================================================
 * PRODUCT FORM BRAND OPTION
 * ============================================================
 */

export interface BrandSelectOption {
  value: string;
  label: string;
}

/*
 * ============================================================
 * PRODUCT FORM BRAND OPTIONS HOOK
 * ============================================================
 *
 * Features:
 *
 * - First 10 brands
 * - Server-side search
 * - 300ms debounce
 * - Infinite scroll
 * - Page accumulation
 * - Duplicate protection
 * - Selected brand lookup for edit mode
 * - No synchronous setState inside effects
 * ============================================================
 */

export function useBrandOptions(
  selectedId?: string,
) {
  /*
   * ============================================================
   * STATE
   * ============================================================
   */

  const [page, setPage] =
    useState(DEFAULT_PAGE);

  const [search, setSearch] =
    useState('');

  const [debouncedSearch, setDebouncedSearch] =
    useState('');

  const [options, setOptions] =
    useState<BrandSelectOption[]>([]);

  const [hasMore, setHasMore] =
    useState(false);

  /*
   * ============================================================
   * LAZY QUERY
   * ============================================================
   */

  const [
    triggerBrandsQuery,
    {
      isFetching,
      isError,
      error,
    },
  ] = useLazyGetAdminBrandsQuery();

  /*
   * ============================================================
   * SELECTED BRAND
   * ============================================================
   */

  const {
    data: selectedBrand,
    isLoading:
      isSelectedBrandLoading,
  } = useGetAdminBrandByIdQuery(
    selectedId ?? '',
    {
      skip: !selectedId,
    },
  );

  /*
   * ============================================================
   * SEARCH DEBOUNCE
   * ============================================================
   */

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(
        search.trim(),
      );
    }, SEARCH_DEBOUNCE);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search]);

  /*
   * ============================================================
   * FETCH SEARCH RESULT
   * ============================================================
   */

  useEffect(() => {
    let cancelled = false;

    const runSearch = async () => {
      try {
        const response =
          await triggerBrandsQuery({
            page: DEFAULT_PAGE,
            limit: DEFAULT_LIMIT,
            search:
              debouncedSearch ||
              undefined,
            status: 'all',
          }).unwrap();

        if (cancelled) {
          return;
        }

        const nextOptions =
          (response.data ?? []).map(
            (brand) => ({
              value: brand._id,
              label: brand.name,
            }),
          );

        setOptions(nextOptions);

        setPage(DEFAULT_PAGE);

        setHasMore(
          DEFAULT_PAGE <
            (response.pagination
              .totalPages ?? 1),
        );
      } catch {
        if (cancelled) {
          return;
        }

        setOptions([]);
        setHasMore(false);
        setPage(DEFAULT_PAGE);
      }
    };

    void runSearch();

    return () => {
      cancelled = true;
    };
  }, [
    debouncedSearch,
    triggerBrandsQuery,
  ]);

  /*
   * ============================================================
   * SELECTED OPTION
   * ============================================================
   */

  const selectedOption =
    useMemo<
      BrandSelectOption | undefined
    >(() => {
      if (!selectedBrand) {
        return undefined;
      }

      return {
        value: selectedBrand._id,
        label: selectedBrand.name,
      };
    }, [selectedBrand]);

  /*
   * ============================================================
   * MERGED OPTIONS
   * ============================================================
   */

  const mergedOptions =
    useMemo(() => {
      if (!selectedOption) {
        return options;
      }

      const exists = options.some(
        (option) =>
          option.value ===
          selectedOption.value,
      );

      if (exists) {
        return options;
      }

      return [
        selectedOption,
        ...options,
      ];
    }, [
      options,
      selectedOption,
    ]);

  /*
   * ============================================================
   * SEARCH HANDLER
   * ============================================================
   */

  const handleSearch = (
    value: string,
  ) => {
    setSearch(value);

    /*
     * Immediately reset the UI.
     *
     * Actual API request waits for debounce.
     */
    setOptions([]);
    setPage(DEFAULT_PAGE);
    setHasMore(false);
  };

  /*
   * ============================================================
   * LOAD MORE
   * ============================================================
   */

  const loadMore = async () => {
    if (isFetching) {
      return;
    }

    if (isSelectedBrandLoading) {
      return;
    }

    if (!hasMore) {
      return;
    }

    const nextPage = page + 1;

    try {
      const response =
        await triggerBrandsQuery({
          page: nextPage,
          limit: DEFAULT_LIMIT,
          search:
            debouncedSearch ||
            undefined,
          status: 'all',
        }).unwrap();

      const nextOptions =
        (response.data ?? []).map(
          (brand) => ({
            value: brand._id,
            label: brand.name,
          }),
        );

      /*
       * Append and deduplicate.
       */
      setOptions(
        (currentOptions) => {
          const optionMap =
            new Map(
              currentOptions.map(
                (option) => [
                  option.value,
                  option,
                ],
              ),
            );

          nextOptions.forEach(
            (option) => {
              optionMap.set(
                option.value,
                option,
              );
            },
          );

          return Array.from(
            optionMap.values(),
          );
        },
      );

      setPage(nextPage);

      setHasMore(
        nextPage <
          (response.pagination
            .totalPages ?? 1),
      );
    } catch {
      /*
       * Keep current options/page intact
       * if next page fails.
       */
    }
  };

  /*
   * ============================================================
   * LOADING STATES
   * ============================================================
   */

  const isSearchPending =
    search.trim() !==
    debouncedSearch;

  const isInitialLoading =
    isSearchPending ||
    isSelectedBrandLoading ||
    (isFetching &&
      options.length === 0);

  const isLoadingMore =
    isFetching &&
    options.length > 0;

  /*
   * ============================================================
   * RETURN
   * ============================================================
   */

  return {
    options: mergedOptions,

    selectedOption,

    search,
    setSearch: handleSearch,

    hasMore,
    loadMore,

    isLoading: isInitialLoading,
    isLoadingMore,

    isFetching,

    isError,
    error,
  };
}