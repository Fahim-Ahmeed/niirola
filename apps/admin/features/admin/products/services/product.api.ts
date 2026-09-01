import { baseApi } from '@/store/api/baseApi';

import type { AdminProduct, AdminProductsResponse, ProductStatus } from '../types/product.types';

export interface CreateProductPayload {
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: string;
  images?: {
    mediaId: string;
    alt?: string;
    isPrimary?: boolean;
    sortOrder?: number;
  }[];
  isActive?: boolean;
}

export type UpdateProductPayload = Partial<CreateProductPayload>;

export interface ProductResponse {
  success: boolean;
  message: string;
  data: AdminProduct;
}

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminProducts: builder.query<AdminProduct[], ProductStatus | void>({
      query: (status = 'all') => ({
        url: '/product/admin',
        method: 'GET',
        params: {
          status,
        },
      }),

      transformResponse: (response: AdminProductsResponse) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((product) => ({
                type: 'Product' as const,
                id: product._id,
              })),
              { type: 'Product' as const, id: 'LIST' },
            ]
          : [{ type: 'Product' as const, id: 'LIST' }],
    }),

    createProduct: builder.mutation<ProductResponse, CreateProductPayload>({
      query: (body) => ({
        url: '/products',
        method: 'POST',
        body,
      }),

      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),

    updateProduct: builder.mutation<ProductResponse, { id: string; data: UpdateProductPayload }>({
      query: ({ id, data }) => ({
        url: `/products/${id}`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    deleteProduct: builder.mutation<ProductResponse, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),

      invalidatesTags: (_result, _error, id) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    reactivateProduct: builder.mutation<ProductResponse, string>({
      query: (id) => ({
        url: `/products/${id}/reactivate`,
        method: 'POST',
      }),

      invalidatesTags: (_result, _error, id) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetAdminProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useReactivateProductMutation,
} = productApi;
