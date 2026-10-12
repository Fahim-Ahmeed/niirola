
import { baseApi } from '@/store/api/baseApi';

import type {
  CreateShippingRatePayload,
  ShippingRateFilters,
  ShippingRateResponse,
  ShippingRatesResponse,
  ToggleShippingRateStatusPayload,
  UpdateShippingRatePayload,
} from '../types/shippingRate.types';

export const shippingRateApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getShippingRates: builder.query<
      ShippingRatesResponse,
      ShippingRateFilters | void
    >({
      query: (filters) => ({
        url: '/shipping-rates',
        method: 'GET',
        params: filters
          ? {
              ...(filters.courierProviderId
                ? { courierProviderId: filters.courierProviderId }
                : {}),
              ...(filters.shippingZoneId
                ? { shippingZoneId: filters.shippingZoneId }
                : {}),
              ...(filters.isActive !== undefined
                ? { isActive: filters.isActive }
                : {}),
            }
          : undefined,
      }),
      providesTags: (result) => [
        { type: 'Shipping', id: 'SHIPPING_RATE_LIST' },
        ...(result?.data ?? []).map((rate) => ({
          type: 'Shipping' as const,
          id: `SHIPPING_RATE_${rate._id}`,
        })),
      ],
    }),

    getShippingRateById: builder.query<ShippingRateResponse, string>({
      query: (rateId) => ({
        url: `/shipping-rates/${rateId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, rateId) => [
        { type: 'Shipping', id: `SHIPPING_RATE_${rateId}` },
      ],
    }),

    createShippingRate: builder.mutation<
      ShippingRateResponse,
      CreateShippingRatePayload
    >({
      query: (data) => ({
        url: '/shipping-rates',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [{ type: 'Shipping', id: 'SHIPPING_RATE_LIST' }],
    }),

    updateShippingRate: builder.mutation<
      ShippingRateResponse,
      { rateId: string; data: UpdateShippingRatePayload }
    >({
      query: ({ rateId, data }) => ({
        url: `/shipping-rates/${rateId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { rateId }) => [
        { type: 'Shipping', id: 'SHIPPING_RATE_LIST' },
        { type: 'Shipping', id: `SHIPPING_RATE_${rateId}` },
      ],
    }),

    toggleShippingRateStatus: builder.mutation<
      ShippingRateResponse,
      { rateId: string; data: ToggleShippingRateStatusPayload }
    >({
      query: ({ rateId, data }) => ({
        url: `/shipping-rates/${rateId}/status`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { rateId }) => [
        { type: 'Shipping', id: 'SHIPPING_RATE_LIST' },
        { type: 'Shipping', id: `SHIPPING_RATE_${rateId}` },
      ],
    }),

    deleteShippingRate: builder.mutation<
      { success: boolean; message?: string },
      string
    >({
      query: (rateId) => ({
        url: `/shipping-rates/${rateId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, rateId) => [
        { type: 'Shipping', id: 'SHIPPING_RATE_LIST' },
        { type: 'Shipping', id: `SHIPPING_RATE_${rateId}` },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetShippingRatesQuery,
  useGetShippingRateByIdQuery,
  useCreateShippingRateMutation,
  useUpdateShippingRateMutation,
  useToggleShippingRateStatusMutation,
  useDeleteShippingRateMutation,
} = shippingRateApi;
