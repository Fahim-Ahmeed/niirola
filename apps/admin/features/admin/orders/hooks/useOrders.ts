import { useEffect, useState } from 'react';

import { useGetAdminOrdersQuery } from '../api/orderApi';

import type {
  AdminOrdersQuery,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ShipmentStatus,
} from '../types/order.types';

const DEFAULT_LIMIT = 12;
const SEARCH_DEBOUNCE_MS = 400;

export const useOrders = () => {
  // ---------------------------------------------------------------------------
  // Filters
  // ---------------------------------------------------------------------------

  const [status, setStatus] = useState<OrderStatus | 'all'>('all');

  const [paymentMethod, setPaymentMethod] = useState<
    PaymentMethod | 'all'
  >('all');

  const [paymentStatus, setPaymentStatus] = useState<
    PaymentStatus | 'all'
  >('all');

  const [shipmentStatus, setShipmentStatus] = useState<
    ShipmentStatus | 'all'
  >('all');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  const [page, setPage] = useState(1);

  const limit = DEFAULT_LIMIT;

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

  const handleStatusChange = (value: OrderStatus | 'all') => {
    setStatus(value);
    setPage(1);
  };

  const handlePaymentMethodChange = (
    value: PaymentMethod | 'all',
  ) => {
    setPaymentMethod(value);
    setPage(1);
  };

  const handlePaymentStatusChange = (
    value: PaymentStatus | 'all',
  ) => {
    setPaymentStatus(value);
    setPage(1);
  };

  const handleShipmentStatusChange = (
    value: ShipmentStatus | 'all',
  ) => {
    setShipmentStatus(value);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // ---------------------------------------------------------------------------
  // Pagination handler
  // ---------------------------------------------------------------------------

  const handlePageChange = (nextPage: number) => {
    if (!Number.isInteger(nextPage) || nextPage < 1) {
      return;
    }

    setPage(nextPage);
  };

  // ---------------------------------------------------------------------------
  // Admin order query
  // ---------------------------------------------------------------------------

  const query: AdminOrdersQuery = {
    page,
    limit,

    status: status === 'all' ? undefined : status,

    paymentMethod:
      paymentMethod === 'all' ? undefined : paymentMethod,

    paymentStatus:
      paymentStatus === 'all' ? undefined : paymentStatus,

    shipmentStatus:
      shipmentStatus === 'all' ? undefined : shipmentStatus,

    search: debouncedSearch || undefined,
  };

  const ordersQuery = useGetAdminOrdersQuery(query);

  // ---------------------------------------------------------------------------
  // Return
  // ---------------------------------------------------------------------------

  return {
    // Data
    orders: ordersQuery.data?.orders ?? [],
    pagination: ordersQuery.data?.pagination,

    // Query state
    isLoading: ordersQuery.isLoading,
    isFetching: ordersQuery.isFetching,
    isError: ordersQuery.isError,
    error: ordersQuery.error,
    refetch: ordersQuery.refetch,

    // Filters
    status,
    setStatus: handleStatusChange,

    paymentMethod,
    setPaymentMethod: handlePaymentMethodChange,

    paymentStatus,
    setPaymentStatus: handlePaymentStatusChange,

    shipmentStatus,
    setShipmentStatus: handleShipmentStatusChange,

    search,
    setSearch: handleSearchChange,

    // Pagination
    page,
    setPage: handlePageChange,

    limit,
  };
};