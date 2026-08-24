"use client";

import {
  useCancelMyOrderMutation,
  useGetMyOrderQuery,
  useGetMyOrdersQuery,
} from "@/store/api/orderApi";

import type { GetOrdersParams } from "@/store/api/orderApi";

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
