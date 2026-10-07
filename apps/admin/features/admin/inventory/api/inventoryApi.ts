import { baseApi } from '@/store/api/baseApi';

import type {
  AdminInventoryListItem,
  AdjustInventoryPayload,
  InventoryHistoryQuery,
  InventoryHistoryResponse,
  InventoryListQuery,
  InventoryListResponse,
  RestockInventoryPayload,
} from '../types/inventory.types';

interface InventoryApiResponse<T> {
  success: boolean;
  data: T;
}

export const inventoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminInventory: builder.query<
      InventoryApiResponse<InventoryListResponse>,
      InventoryListQuery
    >({
      query: (params) => ({
        url: '/admin/inventory',
        params,
      }),
      providesTags: ['Inventory'],
    }),

    getAdminInventoryVariant: builder.query<
      InventoryApiResponse<AdminInventoryListItem>,
      string
    >({
      query: (variantId) => `/admin/inventory/${variantId}`,
      providesTags: (_result, _error, variantId) => [
        {
          type: 'Inventory',
          id: variantId,
        },
      ],
    }),

    getAdminInventoryHistory: builder.query<
      InventoryApiResponse<InventoryHistoryResponse>,
      {
        variantId: string;
        params?: InventoryHistoryQuery;
      }
    >({
      query: ({ variantId, params }) => ({
        url: `/admin/inventory/${variantId}/history`,
        params,
      }),
      providesTags: (_result, _error, { variantId }) => [
        {
          type: 'Inventory',
          id: `${variantId}-history`,
        },
      ],
    }),

    restockAdminInventory: builder.mutation<
      InventoryApiResponse<AdminInventoryListItem>,
      {
        variantId: string;
        body: RestockInventoryPayload;
      }
    >({
      query: ({ variantId, body }) => ({
        url: `/admin/inventory/${variantId}/restock`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { variantId }) => [
        'Inventory',
        {
          type: 'Inventory',
          id: variantId,
        },
        {
          type: 'Inventory',
          id: `${variantId}-history`,
        },
      ],
    }),

    adjustAdminInventory: builder.mutation<
      InventoryApiResponse<AdminInventoryListItem>,
      {
        variantId: string;
        body: AdjustInventoryPayload;
      }
    >({
      query: ({ variantId, body }) => ({
        url: `/admin/inventory/${variantId}/adjust`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { variantId }) => [
        'Inventory',
        {
          type: 'Inventory',
          id: variantId,
        },
        {
          type: 'Inventory',
          id: `${variantId}-history`,
        },
      ],
    }),
  }),
});

export const {
  useGetAdminInventoryQuery,
  useGetAdminInventoryVariantQuery,
  useGetAdminInventoryHistoryQuery,
  useRestockAdminInventoryMutation,
  useAdjustAdminInventoryMutation,
} = inventoryApi;