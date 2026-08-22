import { baseApi } from "./baseApi";

import type {
  GetProductResponse,
  GetProductsResponse,
} from "@/features/products/types/product.types";

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<GetProductsResponse, void>({
      query: () => "/product",
      providesTags: ["Product"],
    }),

    getProductBySlug: builder.query<GetProductResponse, string>({
      query: (slug) => `/product/slug/${slug}`,
      providesTags: ["Product"],
    }),
  }),
});

export const { useGetProductsQuery, useGetProductBySlugQuery } = productsApi;
