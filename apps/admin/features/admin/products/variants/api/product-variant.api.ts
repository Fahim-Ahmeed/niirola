import { baseApi } from '@/store/api/baseApi';

import type {
  ProductVariant,
  ProductVariantPayload,
  UpdateProductVariantPayload,
} from '../types/product-variant.types';

interface ProductVariantsResponse {
  success: boolean;
  message?: string;
  data: ProductVariant[];
}

interface ProductVariantResponse {
  success: boolean;
  message: string;
  data: ProductVariant;
}

export type ProductVariantStatus = 'active' | 'inactive' | 'all';

export const productVariantApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProductVariants: builder.query<ProductVariant[], string | void>({
      query: (productId) => ({
        url: '/product-variants',
        method: 'GET',
        params: productId ? { productId } : undefined,
      }),
      transformResponse: (response: ProductVariantsResponse) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map((variant) => ({
                type: 'ProductVariant' as const,
                id: variant._id,
              })),
              {
                type: 'ProductVariant' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'ProductVariant' as const,
                id: 'LIST',
              },
            ],
    }),

    getAdminProductVariants: builder.query<
      ProductVariant[],
      {
        status?: ProductVariantStatus;
        productId?: string;
      } | void
    >({
      query: ({ status = 'all', productId } = {}) => ({
        url: '/product-variants/admin',
        method: 'GET',
        params: {
          status,
          ...(productId ? { productId } : {}),
        },
      }),
      transformResponse: (response: ProductVariantsResponse) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map((variant) => ({
                type: 'ProductVariant' as const,
                id: variant._id,
              })),
              {
                type: 'ProductVariant' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'ProductVariant' as const,
                id: 'LIST',
              },
            ],
    }),

    getProductVariantById: builder.query<ProductVariant, string>({
      query: (id) => ({
        url: `/product-variants/${id}`,
        method: 'GET',
      }),
      transformResponse: (response: ProductVariantResponse) => response.data,
      providesTags: (_result, _error, id) => [
        {
          type: 'ProductVariant',
          id,
        },
      ],
    }),

    createProductVariant: builder.mutation<ProductVariantResponse, ProductVariantPayload>({
      query: (body) => ({
        url: '/product-variants',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        {
          type: 'ProductVariant',
          id: 'LIST',
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    updateProductVariant: builder.mutation<
      ProductVariantResponse,
      {
        id: string;
        data: UpdateProductVariantPayload;
      }
    >({
      query: ({ id, data }) => ({
        url: `/product-variants/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        {
          type: 'ProductVariant',
          id,
        },
        {
          type: 'ProductVariant',
          id: 'LIST',
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    deleteProductVariant: builder.mutation<ProductVariantResponse, string>({
      query: (id) => ({
        url: `/product-variants/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        {
          type: 'ProductVariant',
          id,
        },
        {
          type: 'ProductVariant',
          id: 'LIST',
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    reactivateProductVariant: builder.mutation<ProductVariantResponse, string>({
      query: (id) => ({
        url: `/product-variants/${id}/reactivate`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [
        {
          type: 'ProductVariant',
          id,
        },
        {
          type: 'ProductVariant',
          id: 'LIST',
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),
  }),
});

export const {
  useGetProductVariantsQuery,
  useGetAdminProductVariantsQuery,
  useGetProductVariantByIdQuery,
  useCreateProductVariantMutation,
  useUpdateProductVariantMutation,
  useDeleteProductVariantMutation,
  useReactivateProductVariantMutation,
} = productVariantApi;
