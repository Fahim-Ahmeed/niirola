import { baseApi } from '@/store/api/baseApi';

import type {
  AdminCategory,
  CategoryResponse,
  CreateCategoryPayload,
  GetAdminCategoriesParams,
  GetAdminCategoriesResponse,
  UpdateCategoryPayload,
} from '../types/category.types';

export const categoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ============================================================
     * PUBLIC CATEGORIES
     * ============================================================
     */

    getCategories: builder.query<AdminCategory[], void>({
      query: () => ({
        url: '/categories',
        method: 'GET',
      }),

      transformResponse: (response: { success: boolean; data: AdminCategory[] }) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((category) => ({
                type: 'Category' as const,
                id: category._id,
              })),

              {
                type: 'Category' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'Category' as const,
                id: 'LIST',
              },
            ],
    }),

    /*
     * ============================================================
     * PUBLIC CATEGORY BY ID
     * ============================================================
     */

    getCategoryById: builder.query<AdminCategory, string>({
      query: (id) => ({
        url: `/categories/${id}`,
        method: 'GET',
      }),

      transformResponse: (response: CategoryResponse) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: 'Category',
          id,
        },
      ],
    }),

    /*
     * ============================================================
     * ADMIN CATEGORIES
     * ============================================================
     *
     * Supports:
     * - pagination
     * - search
     * - status
     * - totalProducts
     * - activeProducts
     * ============================================================
     */

    getAdminCategories: builder.query<GetAdminCategoriesResponse, GetAdminCategoriesParams | void>({
      query: (params) => ({
        url: '/categories/admin',
        method: 'GET',
        params: params ?? undefined,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.data.map((category) => ({
                type: 'Category' as const,
                id: category._id,
              })),

              {
                type: 'Category' as const,
                id: 'ADMIN_LIST',
              },
            ]
          : [
              {
                type: 'Category' as const,
                id: 'ADMIN_LIST',
              },
            ],
    }),

    /*
     * ============================================================
     * ADMIN CATEGORY BY ID
     * ============================================================
     *
     * Works for both active and inactive categories.
     * ============================================================
     */
getAdminCategoryById: builder.query<AdminCategory, string>({
  query: (id) => ({
    url: `/categories/admin/${id}`,
    method: 'GET',
  }),

  transformResponse: (response: CategoryResponse) => response.data,

  providesTags: (_result, _error, id) => [
    {
      type: 'Category',
      id,
    },
  ],
}),

    /*
     * ============================================================
     * CREATE CATEGORY
     * ============================================================
     */

    createCategory: builder.mutation<CategoryResponse, CreateCategoryPayload>({
      query: (body) => ({
        url: '/categories',
        method: 'POST',
        body,
      }),

      invalidatesTags: [
        {
          type: 'Category',
          id: 'LIST',
        },

        {
          type: 'Category',
          id: 'ADMIN_LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * UPDATE CATEGORY
     * ============================================================
     */
/*
 * ============================================================
 * REORDER CATEGORIES
 * ============================================================
 */

reorderCategories: builder.mutation<
  GetAdminCategoriesResponse,
  {
    orderedIds: string[];
  }
>({
  query: (body) => ({
    url: '/categories/reorder',
    method: 'PATCH',
    body,
  }),

  invalidatesTags: [
    {
      type: 'Category',
      id: 'LIST',
    },
    {
      type: 'Category',
      id: 'ADMIN_LIST',
    },
  ],
}),
    updateCategory: builder.mutation<
      CategoryResponse,
      {
        id: string;
        data: UpdateCategoryPayload;
      }
    >({
      query: ({ id, data }) => ({
        url: `/categories/${id}`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        {
          type: 'Category',
          id,
        },

        {
          type: 'Category',
          id: 'LIST',
        },

        {
          type: 'Category',
          id: 'ADMIN_LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * ACTIVATE CATEGORY
     * ============================================================
     */

    activateCategory: builder.mutation<CategoryResponse, string>({
      query: (id) => ({
        url: `/categories/${id}/activate`,
        method: 'PATCH',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Category',
          id,
        },

        {
          type: 'Category',
          id: 'LIST',
        },

        {
          type: 'Category',
          id: 'ADMIN_LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * DEACTIVATE CATEGORY
     * ============================================================
     */

    deactivateCategory: builder.mutation<CategoryResponse, string>({
      query: (id) => ({
        url: `/categories/${id}/deactivate`,
        method: 'PATCH',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Category',
          id,
        },

        {
          type: 'Category',
          id: 'LIST',
        },

        {
          type: 'Category',
          id: 'ADMIN_LIST',
        },
      ],
    }),
  }),
});

/*
 * ============================================================
 * HOOKS
 * ============================================================
 */

export const {
  useGetCategoriesQuery,
  useGetCategoryByIdQuery,
  useGetAdminCategoriesQuery,
  useLazyGetAdminCategoriesQuery,
  useGetAdminCategoryByIdQuery,
  useLazyGetAdminCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useActivateCategoryMutation,
  useDeactivateCategoryMutation,
  useReorderCategoriesMutation,
} = categoryApi;
