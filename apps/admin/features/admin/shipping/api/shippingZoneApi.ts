import { baseApi } from '@/store/api/baseApi';

import type {
  CreateShippingZoneInput,
  DeleteShippingZoneResponse,
  ShippingZoneResponse,
  ShippingZonesResponse,
  UpdateShippingZoneInput,
} from '../types/shippingZone.types';

export const shippingZoneApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getShippingZones: builder.query<ShippingZonesResponse, void>({
      query: () => ({
        url: '/shipping',
        method: 'GET',
      }),

      providesTags: (result) => [
        { type: 'Shipping', id: 'ZONE_LIST' },

        ...(result?.data ?? []).map((zone) => ({
          type: 'Shipping' as const,
          id: `ZONE_${zone._id}`,
        })),
      ],
    }),

    getShippingZoneById: builder.query<ShippingZoneResponse, string>({
      query: (zoneId) => ({
        url: `/shipping/${zoneId}`,
        method: 'GET',
      }),

      providesTags: (_result, _error, zoneId) => [
        {
          type: 'Shipping',
          id: `ZONE_${zoneId}`,
        },
      ],
    }),

    createShippingZone: builder.mutation<ShippingZoneResponse, CreateShippingZoneInput>({
      query: (data) => ({
        url: '/shipping',
        method: 'POST',
        body: data,
      }),

      invalidatesTags: [{ type: 'Shipping', id: 'ZONE_LIST' }],
    }),

    updateShippingZone: builder.mutation<
      ShippingZoneResponse,
      {
        zoneId: string;
        data: UpdateShippingZoneInput;
      }
    >({
      query: ({ zoneId, data }) => ({
        url: `/shipping/${zoneId}`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { zoneId }) => [
        { type: 'Shipping', id: 'ZONE_LIST' },
        { type: 'Shipping', id: `ZONE_${zoneId}` },
      ],
    }),

    deleteShippingZone: builder.mutation<DeleteShippingZoneResponse, string>({
      query: (zoneId) => ({
        url: `/shipping/${zoneId}`,
        method: 'DELETE',
      }),

      invalidatesTags: (_result, _error, zoneId) => [
        { type: 'Shipping', id: 'ZONE_LIST' },
        { type: 'Shipping', id: `ZONE_${zoneId}` },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetShippingZonesQuery,
  useGetShippingZoneByIdQuery,
  useCreateShippingZoneMutation,
  useUpdateShippingZoneMutation,
  useDeleteShippingZoneMutation,
} = shippingZoneApi;
