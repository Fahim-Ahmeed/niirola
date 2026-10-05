import { baseApi } from '@/store/api/baseApi';

import type {
  AdminBrand,
  Brand,
  BrandResponse,
  CreateBrandPayload,
  GetAdminBrandsParams,
  GetAdminBrandsResponse,
  UpdateBrandPayload,
} from '../types/brand.types';

export interface BrandsResponse {
  success: boolean;
  data: Brand[];
}

export const brandApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Public / customer-facing brands
    getBrands: builder.query<Brand[], void>({
      query: () => ({
        url: '/brands',
        method: 'GET',
      }),

      transformResponse: (response: BrandsResponse) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((brand) => ({
                type: 'Brand' as const,
                id: brand._id,
              })),
              {
                type: 'Brand' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'Brand' as const,
                id: 'LIST',
              },
            ],
    }),

    // Public brand details
    getBrandById: builder.query<Brand, string>({
      query: (id) => ({
        url: `/brands/${id}`,
        method: 'GET',
      }),

      transformResponse: (response: BrandResponse) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: 'Brand',
          id,
        },
      ],
    }),

    // Public brand by SEO slug
    getBrandBySlug: builder.query<Brand, string>({
      query: (slug) => ({
        url: `/brands/slug/${slug}`,
        method: 'GET',
      }),

      transformResponse: (response: BrandResponse) => response.data,

      providesTags: (result) =>
        result
          ? [
              {
                type: 'Brand',
                id: result._id,
              },
            ]
          : [],
    }),

    // Admin brand list
    getAdminBrands: builder.query<GetAdminBrandsResponse, GetAdminBrandsParams | void>({
      query: (params) => ({
        url: '/brands/admin',
        method: 'GET',
        params: {
          page: params?.page,
          limit: params?.limit,
          search: params?.search || undefined,
          status: params?.status || undefined,
        },
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.data.map((brand) => ({
                type: 'Brand' as const,
                id: brand._id,
              })),
              {
                type: 'Brand' as const,
                id: 'ADMIN_LIST',
              },
            ]
          : [
              {
                type: 'Brand' as const,
                id: 'ADMIN_LIST',
              },
            ],
    }),

    // Admin brand details
    getAdminBrandById: builder.query<AdminBrand, string>({
      query: (id) => ({
        url: `/brands/admin/${id}`,
        method: 'GET',
      }),

      transformResponse: (response: BrandResponse & { data: AdminBrand }) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: 'Brand',
          id,
        },
      ],
    }),

    // Create
    createBrand: builder.mutation<BrandResponse, CreateBrandPayload>({
      query: (body) => ({
        url: '/brands',
        method: 'POST',
        body,
      }),

      invalidatesTags: [
        {
          type: 'Brand',
          id: 'LIST',
        },
        {
          type: 'Brand',
          id: 'ADMIN_LIST',
        },
      ],
    }),

    // Update
    updateBrand: builder.mutation<
      BrandResponse,
      {
        id: string;
        data: UpdateBrandPayload;
      }
    >({
      query: ({ id, data }) => ({
        url: `/brands/${id}`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        {
          type: 'Brand',
          id,
        },
        {
          type: 'Brand',
          id: 'LIST',
        },
        {
          type: 'Brand',
          id: 'ADMIN_LIST',
        },
      ],
    }),

    // Soft deactivate
    deactivateBrand: builder.mutation<BrandResponse, string>({
      query: (id) => ({
        url: `/brands/${id}/deactivate`,
        method: 'PATCH',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Brand',
          id,
        },
        {
          type: 'Brand',
          id: 'LIST',
        },
        {
          type: 'Brand',
          id: 'ADMIN_LIST',
        },
      ],
    }),
// Reorder active brands
reorderBrands: builder.mutation<
  GetAdminBrandsResponse,
  { orderedIds: string[] }
>({
  query: (body) => ({
    url: '/brands/reorder',
    method: 'PATCH',
    body,
  }),

  invalidatesTags: [
    {
      type: 'Brand',
      id: 'LIST',
    },
    {
      type: 'Brand',
      id: 'ADMIN_LIST',
    },
  ],
}),
    // Reactivate
    activateBrand: builder.mutation<BrandResponse, string>({
      query: (id) => ({
        url: `/brands/${id}/activate`,
        method: 'PATCH',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Brand',
          id,
        },
        {
          type: 'Brand',
          id: 'LIST',
        },
        {
          type: 'Brand',
          id: 'ADMIN_LIST',
        },
      ],
    }),
  }),
});

export const {
  useGetBrandsQuery,
  useGetBrandByIdQuery,
  useGetBrandBySlugQuery,
  useGetAdminBrandsQuery,
  useLazyGetAdminBrandsQuery,
  useGetAdminBrandByIdQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,
  useDeactivateBrandMutation,
  useActivateBrandMutation,
  useReorderBrandsMutation,
} = brandApi
