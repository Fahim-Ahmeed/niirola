'use client';

import { useEffect, useMemo, useState } from 'react';

import {
  useActivateBrandMutation,
  useDeactivateBrandMutation,
  useGetAdminBrandByIdQuery,
  useGetAdminBrandsQuery,
  useLazyGetAdminBrandsQuery,
} from '../api/brandApi';

import type {
  BrandStatus,
  GetAdminBrandsParams,
} from '../types/brand.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const DEFAULT_STATUS: BrandStatus = 'all';
const SEARCH_DEBOUNCE = 300;

/*
 * ============================================================
 * ADMIN BRANDS HOOK
 * ============================================================
 *
 * Used by the Brand management/list page.
 *
 * This hook is intentionally independent from
 * ProductForm's server-side selector.
 * ============================================================
 */

export function useBrands() {
  /*
   * ============================================================
   * FILTER STATE
   * ============================================================
   */

  const [page, setPageState] = useState(DEFAULT_PAGE);
  const [limit, setLimitState] = useState(DEFAULT_LIMIT);
  const [status, setStatusState] =
    useState<BrandStatus>(DEFAULT_STATUS);
  const [search, setSearchState] = useState('');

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
   * QUERY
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
   * MUTATIONS
   * ============================================================
   */

  const [activateBrand, activateState] =
    useActivateBrandMutation();

  const [deactivateBrand, deactivateState] =
    useDeactivateBrandMutation();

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
      Math.max(totalPages, DEFAULT_PAGE),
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
    brands: data?.data ?? [],
    pagination,

    search,
    status,
    limit,
    page,

    setSearch,
    setStatus,
    setLimit,
    setPage,

    isLoading,
    isFetching,
    isError,
    error,
    refetch,

    activateBrand: handleActivateBrand,
    deactivateBrand: handleDeactivateBrand,

    isActivating: activateState.isLoading,
    isDeactivating: deactivateState.isLoading,

    isMutating:
      activateState.isLoading ||
      deactivateState.isLoading,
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

export function useBrandOptions(selectedId?: string) {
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
   *
   * We intentionally use the lazy query here.
   *
   * This allows us to append page results directly from the
   * request callback instead of synchronizing API data into
   * local state through useEffect.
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
   *
   * Needed for edit mode when selected brand is not present
   * in the first page.
   */

  const {
    data: selectedBrand,
    isLoading: isSelectedBrandLoading,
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
   *
   * The effect only schedules the debounce callback.
   *
   * It does NOT synchronously call setState.
   */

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
   * FETCH SEARCH RESULT
   * ============================================================
   *
   * Runs after the debounce value changes.
   *
   * State updates happen inside the async query callback,
   * not synchronously inside the effect body.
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
              debouncedSearch || undefined,
            status: 'all',
          }).unwrap();

        if (cancelled) {
          return;
        }

        const nextOptions =
          (response.data ?? []).map((brand) => ({
            value: brand._id,
            label: brand.name,
          }));

        setOptions(nextOptions);

        setPage(DEFAULT_PAGE);

        setHasMore(
          DEFAULT_PAGE <
            (response.pagination.totalPages ?? 1),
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

  const selectedOption = useMemo<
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
   *
   * The selected brand is included even when it isn't part
   * of the current paginated result.
   */

  const mergedOptions = useMemo(() => {
    if (!selectedOption) {
      return options;
    }

    const exists = options.some(
      (option) =>
        option.value === selectedOption.value,
    );

    if (exists) {
      return options;
    }

    return [
      selectedOption,
      ...options,
    ];
  }, [options, selectedOption]);

  /*
   * ============================================================
   * SEARCH HANDLER
   * ============================================================
   */

  const handleSearch = (value: string) => {
    setSearch(value);

    /*
     * Immediately reset the UI.
     *
     * The actual API request waits for the debounce.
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
            debouncedSearch || undefined,
          status: 'all',
        }).unwrap();

      const nextOptions =
        (response.data ?? []).map((brand) => ({
          value: brand._id,
          label: brand.name,
        }));

      /*
       * Append and deduplicate.
       */

      setOptions((currentOptions) => {
        const optionMap = new Map(
          currentOptions.map((option) => [
            option.value,
            option,
          ]),
        );

        nextOptions.forEach((option) => {
          optionMap.set(
            option.value,
            option,
          );
        });

        return Array.from(
          optionMap.values(),
        );
      });

      setPage(nextPage);

      setHasMore(
        nextPage <
          (response.pagination.totalPages ?? 1),
      );
    } catch {
      /*
       * Keep the current options/page intact if the
       * next-page request fails.
       */
    }
  };

  /*
   * ============================================================
   * LOADING STATES
   * ============================================================
   */

  const isSearchPending =
    search.trim() !== debouncedSearch;

  const isInitialLoading =
    isSearchPending ||
    isSelectedBrandLoading ||
    (isFetching && options.length === 0);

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