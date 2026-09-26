'use client';

import { useMemo, useState } from 'react';

import { useGetAdminBundlesQuery } from '../api/bundle.api';
import type {
  AdminBundlesQuery,
  BundleStatus,
} from '../types/bundle.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

export const useBundleList = () => {
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [limit] = useState(DEFAULT_LIMIT);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<BundleStatus | undefined>(undefined);

  const queryParams = useMemo<AdminBundlesQuery>(
    () => ({
      page,
      limit,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(status ? { status } : {}),
    }),
    [page, limit, search, status],
  );

  const query = useGetAdminBundlesQuery(queryParams);

  const pagination = query.data?.data.pagination;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(DEFAULT_PAGE);
  };

  const handleStatusChange = (value: BundleStatus | 'all') => {
    setStatus(value === 'all' ? undefined : value);
    setPage(DEFAULT_PAGE);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1) return;

    if (pagination && nextPage > pagination.totalPages) {
      return;
    }

    setPage(nextPage);
  };

  const resetFilters = () => {
    setSearch('');
    setStatus(undefined);
    setPage(DEFAULT_PAGE);
  };

  return {
    ...query,

    bundles: query.data?.data.bundles ?? [],

    pagination,

    page,
    limit,
    search,
    status,

    handleSearchChange,
    handleStatusChange,
    handlePageChange,
    resetFilters,
  };
};