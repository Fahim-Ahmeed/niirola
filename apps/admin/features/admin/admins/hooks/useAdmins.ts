'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { useGetAdminsQuery } from '../api/adminApi';
import type { AdminStatus } from '../types/admin.types';

const DEBOUNCE_DELAY = 400;

export const useAdmins = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pageParam = Number(searchParams.get('page')) || 1;

  const searchParam = searchParams.get('search') ?? '';

  const statusParam = searchParams.get('status');

  const status: AdminStatus | 'all' =
    statusParam === 'active' || statusParam === 'inactive' || statusParam === 'all'
      ? statusParam
      : 'all';

  const [search, setSearch] = useState(searchParam);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());

      const currentSearch = params.get('search') ?? '';
      const normalizedSearch = search.trim();

      if (normalizedSearch === currentSearch) {
        return;
      }

      if (normalizedSearch) {
        params.set('search', normalizedSearch);
      } else {
        params.delete('search');
      }

      params.delete('page');

      const queryString = params.toString();

      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    }, DEBOUNCE_DELAY);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [search, pathname, router, searchParams]);

  const setStatus = (nextStatus: AdminStatus | 'all') => {
    const params = new URLSearchParams(searchParams.toString());

    if (nextStatus === 'all') {
      params.delete('status');
    } else {
      params.set('status', nextStatus);
    }

    params.delete('page');

    const queryString = params.toString();

    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  };

  const setPage = (nextPage: number) => {
    const params = new URLSearchParams(searchParams.toString());

    if (nextPage <= 1) {
      params.delete('page');
    } else {
      params.set('page', String(nextPage));
    }

    const queryString = params.toString();

    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  };

  const queryParams = useMemo(
    () => ({
      page: pageParam,
      limit: 10,
      search: searchParam || undefined,
      status,
    }),
    [pageParam, searchParam, status],
  );

  const { data, isLoading, isFetching, isError, error, refetch } = useGetAdminsQuery(queryParams);

  return {
    admins: data?.items ?? [],

    pagination: data?.pagination ?? {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },

    search,
    setSearch,

    status,
    setStatus,

    page: pageParam,
    setPage,

    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
};
