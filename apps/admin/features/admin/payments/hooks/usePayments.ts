import { useEffect, useState } from 'react';

import { useGetAdminPaymentsQuery } from '../api/paymentApi';

import type {
  AdminPaymentGateway,
  AdminPaymentSortBy,
  AdminPaymentSortOrder,
  AdminPaymentStatus,
  AdminPaymentType,
  AdminPaymentsQuery,
} from '../types/payment.types';

const DEFAULT_LIMIT = 12;
const SEARCH_DEBOUNCE_MS = 400;

export const usePayments = () => {
  // ---------------------------------------------------------------------------
  // Filters
  // ---------------------------------------------------------------------------

  const [status, setStatus] = useState<
    AdminPaymentStatus | 'all'
  >('all');

  const [paymentType, setPaymentType] = useState<
    AdminPaymentType | 'all'
  >('all');

  const [gateway, setGateway] = useState<
    AdminPaymentGateway | 'all'
  >('all');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  const [page, setPage] = useState(1);

  const limit = DEFAULT_LIMIT;

  // ---------------------------------------------------------------------------
  // Sorting
  // ---------------------------------------------------------------------------

  const [sortBy, setSortBy] =
    useState<AdminPaymentSortBy>('createdAt');

  const [sortOrder, setSortOrder] =
    useState<AdminPaymentSortOrder>('desc');

  // ---------------------------------------------------------------------------
  // Search debounce
  // ---------------------------------------------------------------------------

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search]);

  // ---------------------------------------------------------------------------
  // Filter handlers
  // ---------------------------------------------------------------------------

  const handleStatusChange = (
    value: AdminPaymentStatus | 'all',
  ) => {
    setStatus(value);
    setPage(1);
  };

  const handlePaymentTypeChange = (
    value: AdminPaymentType | 'all',
  ) => {
    setPaymentType(value);
    setPage(1);
  };

  const handleGatewayChange = (
    value: AdminPaymentGateway | 'all',
  ) => {
    setGateway(value);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleDateFromChange = (value: string) => {
    setDateFrom(value);
    setPage(1);
  };

  const handleDateToChange = (value: string) => {
    setDateTo(value);
    setPage(1);
  };

  const handleMinAmountChange = (value: string) => {
    setMinAmount(value);
    setPage(1);
  };

  const handleMaxAmountChange = (value: string) => {
    setMaxAmount(value);
    setPage(1);
  };

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  const handlePageChange = (nextPage: number) => {
    if (!Number.isInteger(nextPage) || nextPage < 1) {
      return;
    }

    setPage(nextPage);
  };

  // ---------------------------------------------------------------------------
  // Sorting
  // ---------------------------------------------------------------------------

  const handleSortChange = (
    value: AdminPaymentSortBy,
  ) => {
    setSortBy(value);
    setPage(1);
  };

  const handleSortOrderChange = (
    value: AdminPaymentSortOrder,
  ) => {
    setSortOrder(value);
    setPage(1);
  };

  // ---------------------------------------------------------------------------
  // Numeric filter values
  // ---------------------------------------------------------------------------

  const parsedMinAmount =
    minAmount.trim() === ''
      ? undefined
      : Number(minAmount);

  const parsedMaxAmount =
    maxAmount.trim() === ''
      ? undefined
      : Number(maxAmount);

  // ---------------------------------------------------------------------------
  // Admin payment query
  // ---------------------------------------------------------------------------

  const query: AdminPaymentsQuery = {
    page,
    limit,

    status:
      status === 'all'
        ? undefined
        : status,

    paymentType:
      paymentType === 'all'
        ? undefined
        : paymentType,

    gateway:
      gateway === 'all'
        ? undefined
        : gateway,

    search:
      debouncedSearch || undefined,

    dateFrom:
      dateFrom || undefined,

    dateTo:
      dateTo || undefined,

    minAmount:
      parsedMinAmount !== undefined &&
      Number.isFinite(parsedMinAmount)
        ? parsedMinAmount
        : undefined,

    maxAmount:
      parsedMaxAmount !== undefined &&
      Number.isFinite(parsedMaxAmount)
        ? parsedMaxAmount
        : undefined,

    sortBy,
    sortOrder,
  };

  const paymentsQuery =
    useGetAdminPaymentsQuery(query);

  // ---------------------------------------------------------------------------
  // Return
  // ---------------------------------------------------------------------------

  return {
    // Data
    payments: paymentsQuery.data?.items ?? [],
    pagination: paymentsQuery.data?.pagination,

    // Query state
    isLoading: paymentsQuery.isLoading,
    isFetching: paymentsQuery.isFetching,
    isError: paymentsQuery.isError,
    error: paymentsQuery.error,
    refetch: paymentsQuery.refetch,

    // Filters
    status,
    setStatus: handleStatusChange,

    paymentType,
    setPaymentType: handlePaymentTypeChange,

    gateway,
    setGateway: handleGatewayChange,

    search,
    setSearch: handleSearchChange,

    dateFrom,
    setDateFrom: handleDateFromChange,

    dateTo,
    setDateTo: handleDateToChange,

    minAmount,
    setMinAmount: handleMinAmountChange,

    maxAmount,
    setMaxAmount: handleMaxAmountChange,

    // Sorting
    sortBy,
    setSortBy: handleSortChange,

    sortOrder,
    setSortOrder: handleSortOrderChange,

    // Pagination
    page,
    setPage: handlePageChange,

    limit,
  };
};