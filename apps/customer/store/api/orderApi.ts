import { baseApi } from "@/store/api/baseApi";

import type { MyOrdersResponse, OrderDetailsResponse } from "@/features/order/types/order.types";

export interface GetOrdersParams {
  page?: number;
  limit?: number;
  status?: string;
}

export interface CancelOrderResponse {
  success: boolean;
  message: string;
  data: OrderDetailsResponse["order"];
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ============================================================
     * GET MY ORDERS
     * ============================================================
     *
     * GET /orders
     */

    getMyOrders: builder.query<MyOrdersResponse, GetOrdersParams | void>({
      query: (params) => ({
        url: "/orders",
        method: "GET",
        ...(params ? { params } : {}),
      }),

      transformResponse: (response: ApiResponse<MyOrdersResponse>): MyOrdersResponse => {
        return response.data;
      },

      providesTags: ["Order"],
    }),

    /*
     * ============================================================
     * GET SINGLE ORDER
     * ============================================================
     *
     * GET /orders/:orderId
     */

    getMyOrder: builder.query<OrderDetailsResponse, string>({
      query: (orderId) => ({
        url: `/orders/${orderId}`,
        method: "GET",
      }),

      transformResponse: (response: ApiResponse<OrderDetailsResponse>): OrderDetailsResponse => {
        return response.data;
      },

      providesTags: (_result, _error, orderId) => [{ type: "Order", id: orderId }],
    }),

    /*
     * ============================================================
     * CANCEL ORDER
     * ============================================================
     *
     * PATCH /orders/:orderId/cancel
     */

    cancelMyOrder: builder.mutation<CancelOrderResponse, string>({
      query: (orderId) => ({
        url: `/orders/${orderId}/cancel`,
        method: "PATCH",
      }),

      invalidatesTags: (_result, _error, orderId) => ["Order", { type: "Order", id: orderId }],
    }),
  }),

  overrideExisting: false,
});

export const { useGetMyOrdersQuery, useGetMyOrderQuery, useCancelMyOrderMutation } = orderApi;
