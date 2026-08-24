import { baseApi } from "./baseApi";

import type {
  GetProductResponse,
  GetProductsResponse,
} from "@/features/products/types/product.types";

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * GET PRODUCTS
     * GET /product
     * ==========================================
     */

    getProducts: builder.query<GetProductsResponse, void>({
      query: () => "/product",
      providesTags: ["Product"],
    }),

    /*
     * ==========================================
     * GET PRODUCT BY ID
     * GET /product/:id
     * ==========================================
     */

    getProductById: builder.query<GetProductResponse, string>({
      query: (id) => `/product/${id}`,
      providesTags: ["Product"],
    }),

    /*
     * ==========================================
     * GET PRODUCT BY SLUG
     * GET /product/slug/:slug
     * ==========================================
     */

    getProductBySlug: builder.query<GetProductResponse, string>({
      query: (slug) => `/product/slug/${slug}`,
      providesTags: ["Product"],
    }),
  }),
});

export const { useGetProductsQuery, useGetProductByIdQuery, useGetProductBySlugQuery } =
  productsApi;
