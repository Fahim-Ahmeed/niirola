import { baseApi } from '@/store/api/baseApi';

import type {
  CourierProvider,
  CourierProviderCredentialsApiResponse,
  CreateCourierProviderPayload,
  ToggleCourierProviderStatusPayload,
  UpdateCourierProviderCredentialsPayload,
  UpdateCourierProviderPayload,
} from '../types/courierProvider.types';

interface CourierProvidersResponse {
  success: boolean;
  data: CourierProvider[];
  message?: string;
}

interface CourierProviderResponse {
  success: boolean;
  data: CourierProvider;
  message?: string;
}


interface CourierProviderCredentialsResponse {
  success: boolean;
  data: CourierProviderCredentialsApiResponse;
  message?: string;
}


interface DeleteCourierProviderResponse {
  success: boolean;
  message?: string;
}

export const courierProviderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCourierProviders: builder.query<CourierProvidersResponse, { isActive?: boolean } | void>({
      query: (params) => ({
        url: '/courier-providers',
        method: 'GET',
        params:
          params?.isActive !== undefined
            ? {
              isActive: params.isActive,
            }
            : undefined,
      }),

      providesTags: (result) => [
        { type: 'Shipping', id: 'COURIER_PROVIDER_LIST' },

        ...(result?.data ?? []).map((provider) => ({
          type: 'Shipping' as const,
          id: `COURIER_PROVIDER_${provider._id}`,
        })),
      ],
    }),

    getActiveCourierProviders: builder.query<CourierProvidersResponse, void>({
      query: () => ({
        url: '/courier-providers/active',
        method: 'GET',
      }),

      providesTags: [{ type: 'Shipping', id: 'ACTIVE_COURIER_PROVIDERS' }],
    }),

    getCourierProviderById: builder.query<CourierProviderResponse, string>({
      query: (providerId) => ({
        url: `/courier-providers/${providerId}`,
        method: 'GET',
      }),

      providesTags: (_result, _error, providerId) => [
        {
          type: 'Shipping',
          id: `COURIER_PROVIDER_${providerId}`,
        },
      ],
    }),

    createCourierProvider: builder.mutation<CourierProviderResponse, CreateCourierProviderPayload>({
      query: (data) => ({
        url: '/courier-providers',
        method: 'POST',
        body: data,
      }),

      invalidatesTags: [
        { type: 'Shipping', id: 'COURIER_PROVIDER_LIST' },
        { type: 'Shipping', id: 'ACTIVE_COURIER_PROVIDERS' },
      ],
    }),

    updateCourierProvider: builder.mutation<
      CourierProviderResponse,
      {
        providerId: string;
        data: UpdateCourierProviderPayload;
      }
    >({
      query: ({ providerId, data }) => ({
        url: `/courier-providers/${providerId}`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { providerId }) => [
        { type: 'Shipping', id: 'COURIER_PROVIDER_LIST' },
        { type: 'Shipping', id: 'ACTIVE_COURIER_PROVIDERS' },
        {
          type: 'Shipping',
          id: `COURIER_PROVIDER_${providerId}`,
        },
      ],
    }),

    updateCourierProviderCredentials: builder.mutation<
      CourierProviderResponse,
      {
        providerId: string;
        data: UpdateCourierProviderCredentialsPayload;
      }
    >({
      query: ({ providerId, data }) => ({
        url: `/courier-providers/${providerId}/credentials`,
        method: 'PATCH',
        body: data,
      }),


      invalidatesTags: (_result, _error, { providerId }) => [
        { type: 'Shipping', id: 'COURIER_PROVIDER_LIST' },
        { type: 'Shipping', id: 'ACTIVE_COURIER_PROVIDERS' },
        { type: 'Shipping', id: `COURIER_PROVIDER_${providerId}` },
        { type: 'Shipping', id: `COURIER_PROVIDER_CREDENTIALS_${providerId}` },
      ],

    }),

    getCourierProviderCredentials: builder.query<CourierProviderCredentialsResponse, string>({
      query: (providerId) => ({
        url: `/courier-providers/${providerId}/credentials`,
        method: 'GET',
      }),

      providesTags: (_result, _error, providerId) => [
        {
          type: 'Shipping',
          id: `COURIER_PROVIDER_CREDENTIALS_${providerId}`,
        },
      ],
    }),

    toggleCourierProviderStatus: builder.mutation<
      CourierProviderResponse,
      {
        providerId: string;
        data: ToggleCourierProviderStatusPayload;
      }
    >({
      query: ({ providerId, data }) => ({
        url: `/courier-providers/${providerId}/status`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { providerId }) => [
        { type: 'Shipping', id: 'COURIER_PROVIDER_LIST' },
        { type: 'Shipping', id: 'ACTIVE_COURIER_PROVIDERS' },
        {
          type: 'Shipping',
          id: `COURIER_PROVIDER_${providerId}`,
        },
      ],
    }),

    deleteCourierProvider: builder.mutation<DeleteCourierProviderResponse, string>({
      query: (providerId) => ({
        url: `/courier-providers/${providerId}`,
        method: 'DELETE',
      }),

      invalidatesTags: (_result, _error, providerId) => [
        { type: 'Shipping', id: 'COURIER_PROVIDER_LIST' },
        { type: 'Shipping', id: 'ACTIVE_COURIER_PROVIDERS' },
        {
          type: 'Shipping',
          id: `COURIER_PROVIDER_${providerId}`,
        },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetCourierProvidersQuery,
  useGetActiveCourierProvidersQuery,
  useGetCourierProviderByIdQuery,
  useCreateCourierProviderMutation,
  useUpdateCourierProviderMutation,
  useUpdateCourierProviderCredentialsMutation,
  useGetCourierProviderCredentialsQuery,
  useToggleCourierProviderStatusMutation,
  useDeleteCourierProviderMutation,
} = courierProviderApi;
