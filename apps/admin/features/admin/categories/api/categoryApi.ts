import { baseApi } from '@/store/api/baseApi';

import type {
  AdminCategoriesResponse,
  AdminCategory,
  CategoryResponse,
} from '../types/category.types';

export interface CreateCategoryPayload {
  name: string;
  slug: string;
  description?: string;
  image?: {
    mediaId: string;
    alt?: string;
  } | null;
  isActive?: boolean;
}

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

export const categoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<AdminCategory[], void>({
      query: () => ({
        url: '/categories',
        method: 'GET',
      }),

      transformResponse: (response: AdminCategoriesResponse) => response.data,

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
      ],
    }),

    deleteCategory: builder.mutation<CategoryResponse, string>({
      query: (id) => ({
        url: `/categories/${id}`,
        method: 'DELETE',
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
      ],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;
