import { baseApi } from '@/store/api/baseApi';

import type {
  AdminOrderListItem,
  AdminOrdersQuery,
  AdminOrdersResponse,
  OrderStatus,
} from '../types/order.types';

interface AdminOrdersApiResponse {
  success: boolean;
  message?: string;
  data: AdminOrdersResponse;
}

interface AdminOrderApiResponse {
  success: boolean;
  message?: string;
  data: AdminOrderListItem;
}

interface AdminOrderActionResponse {
  success: boolean;
  message?: string;
  data: AdminOrderListItem;
}

interface AdminOrderActionPayload {
  orderId: string;
  note?: string;
}

interface AddAdminOrderNotePayload {
  orderId: string;
  note: string;
}

interface UpdateAdminOrderStatusPayload {
  orderId: string;
  status: OrderStatus;
  note?: string;
}

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ============================================================
    // GET ADMIN ORDERS
    // ============================================================

    getAdminOrders: builder.query<
      AdminOrdersResponse,
      AdminOrdersQuery | void
    >({
      query: (params = {}) => ({
        url: '/admin/orders',
        method: 'GET',
        params: {
          ...params,
        },
      }),

      transformResponse: (response: AdminOrdersApiResponse) =>
        response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.orders.map((item) => ({
                type: 'Order' as const,
                id: item.order._id,
              })),
              {
                type: 'Order' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'Order' as const,
                id: 'LIST',
              },
            ],
    }),

    // ============================================================
    // GET ADMIN ORDER DETAILS
    // ============================================================

    getAdminOrderById: builder.query<AdminOrderListItem, string>({
      query: (orderId) => ({
        url: `/admin/orders/${orderId}`,
        method: 'GET',
      }),

      transformResponse: (response: AdminOrderApiResponse) =>
        response.data,

      providesTags: (_result, _error, orderId) => [
        {
          type: 'Order',
          id: orderId,
        },
      ],
    }),

    // ============================================================
    // CONFIRM ORDER
    // ============================================================

    confirmAdminOrder: builder.mutation<
      AdminOrderListItem,
      AdminOrderActionPayload
    >({
      query: ({ orderId, note }) => ({
        url: `/admin/orders/${orderId}/confirm`,
        method: 'POST',
        body: {
          note,
        },
      }),

      transformResponse: (response: AdminOrderActionResponse) =>
        response.data,

      invalidatesTags: (_result, _error, { orderId }) => [
        {
          type: 'Order',
          id: orderId,
        },
        {
          type: 'Order',
          id: 'LIST',
        },
      ],
    }),

    // ============================================================
    // CANCEL ORDER
    // ============================================================

    cancelAdminOrder: builder.mutation<
      AdminOrderListItem,
      AdminOrderActionPayload
    >({
      query: ({ orderId, note }) => ({
        url: `/admin/orders/${orderId}/cancel`,
        method: 'POST',
        body: {
          note,
        },
      }),

      transformResponse: (response: AdminOrderActionResponse) =>
        response.data,

      invalidatesTags: (_result, _error, { orderId }) => [
        {
          type: 'Order',
          id: orderId,
        },
        {
          type: 'Order',
          id: 'LIST',
        },
      ],
    }),

    // ============================================================
    // ADD INTERNAL NOTE
    // ============================================================

    addAdminOrderNote: builder.mutation<
      AdminOrderListItem,
      AddAdminOrderNotePayload
    >({
      query: ({ orderId, note }) => ({
        url: `/admin/orders/${orderId}/notes`,
        method: 'POST',
        body: {
          note,
        },
      }),

      transformResponse: (response: AdminOrderActionResponse) =>
        response.data,

      invalidatesTags: (_result, _error, { orderId }) => [
        {
          type: 'Order',
          id: orderId,
        },
        {
          type: 'Order',
          id: 'LIST',
        },
      ],
    }),

    // ============================================================
    // UPDATE ORDER STATUS
    // ============================================================

    updateAdminOrderStatus: builder.mutation<
      AdminOrderListItem,
      UpdateAdminOrderStatusPayload
    >({
      query: ({ orderId, status, note }) => ({
        url: `/admin/orders/${orderId}/status`,
        method: 'PATCH',
        body: {
          status,
          note,
        },
      }),

      transformResponse: (response: AdminOrderActionResponse) =>
        response.data,

      invalidatesTags: (_result, _error, { orderId }) => [
        {
          type: 'Order',
          id: orderId,
        },
        {
          type: 'Order',
          id: 'LIST',
        },
      ],
    }),
  }),
});

export const {
  useGetAdminOrdersQuery,
  useGetAdminOrderByIdQuery,
  useConfirmAdminOrderMutation,
  useCancelAdminOrderMutation,
  useAddAdminOrderNoteMutation,
  useUpdateAdminOrderStatusMutation,
} = orderApi;