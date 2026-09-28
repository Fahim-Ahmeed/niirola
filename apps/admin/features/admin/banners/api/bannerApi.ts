
import { baseApi } from '@/store/api/baseApi';

import type {
  BannerListResponse,
  BannerResponse,
  CreateBannerInput,
  GetAdminBannersParams,
  UpdateBannerInput,
} from '../types/banner.types';

export const bannerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminBanners: builder.query<
      BannerListResponse,
      GetAdminBannersParams | void
    >({
      query: (params) => ({
        url: '/banners/admin',
        method: 'GET',
        ...(params ? { params } : {}),
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.data.banners.map(({ _id }) => ({
                type: 'Banners' as const,
                id: _id,
              })),
              {
                type: 'Banners' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'Banners' as const,
                id: 'LIST',
              },
            ],
    }),

    getAdminBannerById: builder.query<BannerResponse, string>({
      query: (id) => ({
        url: `/banners/admin/${id}`,
        method: 'GET',
      }),

      providesTags: (_result, _error, id) => [
        {
          type: 'Banners',
          id,
        },
      ],
    }),

    createBanner: builder.mutation<
      BannerResponse,
      CreateBannerInput
    >({
      query: (body) => ({
        url: '/banners',
        method: 'POST',
        body,
      }),

      invalidatesTags: [
        {
          type: 'Banners',
          id: 'LIST',
        },
      ],
    }),

    updateBanner: builder.mutation<
      BannerResponse,
      {
        id: string;
        body: UpdateBannerInput;
      }
    >({
      query: ({ id, body }) => ({
        url: `/banners/${id}`,
        method: 'PATCH',
        body,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        {
          type: 'Banners',
          id,
        },
        {
          type: 'Banners',
          id: 'LIST',
        },
      ],
    }),

    activateBanner: builder.mutation<
      BannerResponse,
      string
    >({
      query: (id) => ({
        url: `/banners/${id}/activate`,
        method: 'PATCH',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Banners',
          id,
        },
        {
          type: 'Banners',
          id: 'LIST',
        },
      ],
    }),

    deactivateBanner: builder.mutation<
      BannerResponse,
      string
    >({
      query: (id) => ({
        url: `/banners/${id}/deactivate`,
        method: 'PATCH',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Banners',
          id,
        },
        {
          type: 'Banners',
          id: 'LIST',
        },
      ],
    }),

    deleteBanner: builder.mutation<
      {
        success: boolean;
        message?: string;
      },
      string
    >({
      query: (id) => ({
        url: `/banners/${id}`,
        method: 'DELETE',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Banners',
          id,
        },
        {
          type: 'Banners',
          id: 'LIST',
        },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetAdminBannersQuery,
  useGetAdminBannerByIdQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useActivateBannerMutation,
  useDeactivateBannerMutation,
  useDeleteBannerMutation,
} = bannerApi;
