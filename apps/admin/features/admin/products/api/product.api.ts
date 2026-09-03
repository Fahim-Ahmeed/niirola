import { baseApi } from '@/store/api/baseApi';
import type { ProductCreationVariantPayload } from '../variants/types/product-variant.types';
import type { AdminProduct, AdminProductsResponse, ProductStatus } from '../types/product.types';

export interface ProductImagePayload {
  mediaId: string;
  alt?: string;
  isPrimary?: boolean;
  sortOrder?: number;
}

export interface CreateProductPayload {
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  brand: string;
  category: string;
  status: 'active' | 'inactive' | 'draft';
  condition: 'new' | 'box_packed';
  videoUrl?: string;
  images: {
    mediaId: string;
    alt?: string;
    isPrimary: boolean;
    sortOrder: number;
  }[];
  attributes: Record<string, string>;
  initialSoldCount: number;
  variants: ProductCreationVariantPayload[];
}

export type UpdateProductPayload = Partial<Omit<CreateProductPayload, 'variants'>>;

export interface ProductResponse {
  success: boolean;
  message: string;
  data: AdminProduct;
}

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ============================================================
     * ADMIN PRODUCT LIST
     * ============================================================
     */

    getAdminProducts: builder.query<AdminProduct[], ProductStatus | void>({
      query: (status = 'all') => ({
        url: '/product/admin',
        method: 'GET',
        params: { status },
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

    /*
     * ============================================================
     * SINGLE PRODUCT
     * ============================================================
     */

    getProductById: builder.query<AdminProduct, string>({
      query: (id) => ({
        url: `/product/${id}`,
        method: 'GET',
      }),
      transformResponse: (response: ProductResponse) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Product', id }],
    }),

    /*
     * ============================================================
     * CREATE
     * ============================================================
     */

    createProduct: builder.mutation<ProductResponse, CreateProductPayload>({
      query: (body) => ({
        url: '/product',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),

    /*
     * ============================================================
     * UPDATE
     * ============================================================
     */

    updateProduct: builder.mutation<
      ProductResponse,
      {
        id: string;
        data: UpdateProductPayload;
      }
    >({
      query: ({ id, data }) => ({
        url: `/product/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    /*
     * ============================================================
     * DELETE / DEACTIVATE
     * ============================================================
     */

    deleteProduct: builder.mutation<ProductResponse, string>({
      query: (id) => ({
        url: `/product/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    /*
     * ============================================================
     * REACTIVATE
     * ============================================================
     */

    reactivateProduct: builder.mutation<ProductResponse, string>({
      query: (id) => ({
        url: `/product/${id}/reactivate`,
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
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useReactivateProductMutation,
} = productApi;
