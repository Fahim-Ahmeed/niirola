'use client';

import { useMemo, useState } from 'react';

import type {
  BannerPlacement,
  GetAdminBannersParams,
} from '../types/banner.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

export const useBannerFilters = () => {
  const [search, setSearch] = useState('');
  const [placement, setPlacement] = useState<
    BannerPlacement | 'all'
  >('all');
  const [status, setStatus] = useState<
    'active' | 'inactive' | 'all'
  >('all');
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);

  const params = useMemo<GetAdminBannersParams>(
    () => ({
      page,
      limit,
      ...(search.trim()
        ? { search: search.trim() }
        : {}),
      placement,
      status,
    }),
    [page, limit, search, placement, status],
  );

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(DEFAULT_PAGE);
  };

  const updatePlacement = (
    value: BannerPlacement | 'all',
  ) => {
    setPlacement(value);
    setPage(DEFAULT_PAGE);
  };

  const updateStatus = (
    value: 'active' | 'inactive' | 'all',
  ) => {
    setStatus(value);
    setPage(DEFAULT_PAGE);
  };

  const updatePage = (value: number) => {
    setPage(value);
  };

  const updateLimit = (value: number) => {
    setLimit(value);
    setPage(DEFAULT_PAGE);
  };

  const resetFilters = () => {
    setSearch('');
    setPlacement('all');
    setStatus('all');
    setPage(DEFAULT_PAGE);
    setLimit(DEFAULT_LIMIT);
  };

  return {
    search,
    placement,
    status,
    page,
    limit,

    params,

    setSearch: updateSearch,
    setPlacement: updatePlacement,
    setStatus: updateStatus,
    setPage: updatePage,
    setLimit: updateLimit,

    resetFilters,
  };
};