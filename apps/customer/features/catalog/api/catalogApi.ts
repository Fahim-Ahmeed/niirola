
import { baseApi } from "@/store/api/baseApi";

import type { GetProductsResponse } from "@/features/products/types/product.types";
import type { GetBundlesResponse } from "@/features/bundles/types/bundle.types";

export const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * GET CATALOG PRODUCTS
     * GET /product
     * ==========================================
     */

    getCatalogProducts: builder.query<GetProductsResponse, void>({
      query: () => "/product",
      providesTags: ["Product"],
    }),

    /*
     * ==========================================
     * GET CATALOG BUNDLES
     * GET /bundle
     * ==========================================
     */

    getCatalogBundles: builder.query<GetBundlesResponse, void>({
      query: () => "/bundle",
      providesTags: ["Bundle"],
    }),
  }),
});

export const {
  useGetCatalogProductsQuery,
  useGetCatalogBundlesQuery,
} = catalogApi;

