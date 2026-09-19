import { baseApi } from '@/store/api/baseApi';

import type {
  ShippingAssignmentSettingsResponse,
  UpdateShippingAssignmentPayload,
  UpdateShippingAssignmentResponse,
} from '../types/shippingAssignment.types';

export const shippingAssignmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getShippingAssignmentSettings: builder.query<ShippingAssignmentSettingsResponse, void>({
      query: () => ({
        url: '/shipping/shipping-assignment',
        method: 'GET',
      }),
      providesTags: ['Shipping'],
    }),

    updateShippingAssignmentSettings: builder.mutation<
      UpdateShippingAssignmentResponse,
      UpdateShippingAssignmentPayload
    >({
      query: (body) => ({
        url: '/shipping/shipping-assignment',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Shipping'],
    }),
  }),
});

export const {
  useGetShippingAssignmentSettingsQuery,
  useUpdateShippingAssignmentSettingsMutation,
} = shippingAssignmentApi;
