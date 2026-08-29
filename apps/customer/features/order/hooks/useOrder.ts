"use client";

import {
  useCancelMyOrderMutation,
  useGetMyOrderQuery,
  useGetMyOrdersQuery,
  useGetMyOrderTrackingQuery,
} from "@/store/api/orderApi";

import type { GetOrdersParams } from "@/store/api/orderApi";

/*
 * ============================================================
 * GET MY ORDERS
 * ============================================================
 */

export const useOrders = (params?: GetOrdersParams) => {
  const query = useGetMyOrdersQuery(params);

  return {
    orders: query.data?.orders ?? [],

    pagination: query.data?.pagination,

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};

/*
 * ============================================================
 * GET SINGLE ORDER
 * ============================================================
 */

export const useOrder = (orderId: string) => {
  const query = useGetMyOrderQuery(orderId, {
    skip: !orderId,
  });

  return {
    order: query.data?.order ?? null,

    payment: query.data?.payment ?? null,

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};

/*
 * ============================================================
 * GET ORDER TRACKING
 * ============================================================
 */

export const useOrderTracking = (orderId: string) => {
  const query = useGetMyOrderTrackingQuery(orderId, {
    skip: !orderId,
  });

  return {
    tracking: query.data ?? null,

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};

/*
 * ============================================================
 * CANCEL ORDER
 * ============================================================
 */

export const useCancelOrder = () => {
  const [cancelOrder, mutation] = useCancelMyOrderMutation();

  const handleCancelOrder = async (orderId: string) => {
    return cancelOrder(orderId).unwrap();
  };

  return {
    cancelOrder: handleCancelOrder,

    isCancelling: mutation.isLoading,

    isError: mutation.isError,

    error: mutation.error,

    reset: mutation.reset,
  };
};
