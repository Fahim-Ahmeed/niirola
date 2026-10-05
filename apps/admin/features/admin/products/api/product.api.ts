
import { baseApi } from '@/store/api/baseApi';

import type { ProductCreationVariantPayload } from '../variants/types/product-variant.types';
import type {
  AdminProduct,
  AdminProductsData,
  AdminProductsQuery,
  AdminProductsResponse,
  UpdateProductMerchandisingPayload,
} from '../types/product.types';

/*
 * ============================================================
 * PAYLOAD TYPES
 * ============================================================
 */

export interface ProductImagePayload {
  mediaId: string;
  alt?: string;
  isPrimary?: boolean;
  sortOrder?: number;
}

/*
 * Complete product creation.
 *
 * This is used when creating a fully valid product together
 * with its initial variants.
 *
 * Product status is intentionally excluded.
 *
 * The backend create-product flow determines the initial
 * product lifecycle state.
 */
export interface CreateProductPayload {
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  brand: string;
  categories: string[];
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

/*
 * Normal product update.
 *
 * Status is intentionally excluded.
 *
 * Product lifecycle must be handled through dedicated
 * operations:
 *
 * ACTIVE -> INACTIVE      : deleteProduct
 * INACTIVE -> ACTIVE      : reactivateProduct
 * DRAFT -> ACTIVE         : publishProduct
 */
export type UpdateProductPayload = Partial<
  Omit<CreateProductPayload, 'variants'>
>;
/*
 * Product DB draft payload.
 *
 * Drafts can be incomplete, therefore all fields are optional.
 *
 * Variants are intentionally excluded because Product and
 * ProductVariant are separate domains.
 */
export type CreateProductDraftPayload = Partial<
  Omit<CreateProductPayload, 'initialSoldCount' | 'variants'>
>;

export type UpdateProductDraftPayload = Partial<
  Omit<CreateProductPayload, 'initialSoldCount' | 'variants'>
>;

/*
 * ============================================================
 * RESPONSE TYPES
 * ============================================================
 */

export interface ProductResponse {
  success: boolean;
  message: string;
  data: AdminProduct;
}

/*
 * ============================================================
 * PRODUCT API
 * ============================================================
 */

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ============================================================
     * ADMIN PRODUCT LIST
     * ============================================================
     */

    getAdminProducts: builder.query<AdminProductsData, AdminProductsQuery>({
      query: ({
        status = 'all',
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'desc',
        page = 1,
        limit = 12,
      }) => ({
        url: '/product/admin',
        method: 'GET',
        params: {
          status,
          ...(search.trim() ? { search: search.trim() } : {}),
          sortBy,
          sortOrder,
          page,
          limit,
        },
      }),

      transformResponse: (response: AdminProductsResponse) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.products.map((product) => ({
                type: 'Product' as const,
                id: product._id,
              })),
              {
                type: 'Product' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'Product' as const,
                id: 'LIST',
              },
            ],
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

      providesTags: (_result, _error, id) => [
        {
          type: 'Product',
          id,
        },
      ],
    }),

    /*
     * ============================================================
     * CREATE COMPLETE PRODUCT
     * ============================================================
     *
     * Creates:
     * - Product
     * - Initial ProductVariants
     *
     * Product status is determined by the backend.
     */

    createProduct: builder.mutation<ProductResponse, CreateProductPayload>({
      query: (body) => ({
        url: '/product',
        method: 'POST',
        body,
      }),

      invalidatesTags: [
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * CREATE PRODUCT DB DRAFT
     * ============================================================
     *
     * Draft can be incomplete.
     *
     * Product only.
     * No variants.
     */

    createProductDraft: builder.mutation<
      ProductResponse,
      CreateProductDraftPayload
    >({
      query: (body) => ({
        url: '/product/drafts',
        method: 'POST',
        body,
      }),

      invalidatesTags: [
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * UPDATE PRODUCT DB DRAFT
     * ============================================================
     *
     * Only an existing draft can use this endpoint.
     *
     * Product only.
     * No variants.
     */

    updateProductDraft: builder.mutation<
      ProductResponse,
      {
        id: string;
        data: UpdateProductDraftPayload;
      }
    >({
      query: ({ id, data }) => ({
        url: `/product/${id}/draft`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        {
          type: 'Product',
          id,
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * PUBLISH PRODUCT DRAFT
     * ============================================================
     *
     * DRAFT -> ACTIVE
     *
     * Backend performs strict publish validation and verifies
     * that the product has at least one active variant.
     */

    publishProduct: builder.mutation<ProductResponse, string>({
      query: (id) => ({
        url: `/product/${id}/publish`,
        method: 'POST',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Product',
          id,
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * UPDATE PRODUCT
     * ============================================================
     *
     * Normal update.
     *
     * Status cannot be changed here.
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
        {
          type: 'Product',
          id,
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),
/*
 * ============================================================
 * UPDATE PRODUCT MERCHANDISING
 * ============================================================
 *
 * Dedicated merchandising controls.
 *
 * Controls:
 * - Featured
 * - Priority
 * - Search Boost
 *
 * This intentionally remains separate from normal product
 * information updates so existing product forms are unaffected.
 */

updateProductMerchandising: builder.mutation<
  ProductResponse,
  {
    id: string;
    data: UpdateProductMerchandisingPayload;
  }
>({
  query: ({ id, data }) => ({
    url: `/product/${id}/merchandising`,
    method: 'PATCH',
    body: data,
  }),

  invalidatesTags: (_result, _error, { id }) => [
    {
      type: 'Product',
      id,
    },
    {
      type: 'Product',
      id: 'LIST',
    },
  ],
}),
    /*
     * ============================================================
     * DELETE / DEACTIVATE PRODUCT
     * ============================================================
     *
     * ACTIVE -> INACTIVE
     */

    deleteProduct: builder.mutation<ProductResponse, string>({
      query: (id) => ({
        url: `/product/${id}`,
        method: 'DELETE',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Product',
          id,
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * REACTIVATE PRODUCT
     * ============================================================
     *
     * INACTIVE -> ACTIVE
     *
     * This does NOT reactivate inactive variants automatically.
     */

    reactivateProduct: builder.mutation<ProductResponse, string>({
      query: (id) => ({
        url: `/product/${id}/reactivate`,
        method: 'POST',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Product',
          id,
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * DELETE PRODUCT DRAFT
     * ============================================================
     */

    deleteProductDraft: builder.mutation<ProductResponse, string>({
      query: (id) => ({
        url: `/product/${id}/draft`,
        method: 'DELETE',
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Product',
          id,
        },
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),
  }),
});

/*
 * ============================================================
 * GENERATED HOOKS
 * ============================================================
 */

export const {
  useGetAdminProductsQuery,
  useGetProductByIdQuery,

  useCreateProductMutation,
  useCreateProductDraftMutation,

  useUpdateProductMutation,
  useUpdateProductDraftMutation,
  useUpdateProductMerchandisingMutation,

  useDeleteProductDraftMutation,
  usePublishProductMutation,

  useDeleteProductMutation,
  useReactivateProductMutation,
} = productApi;