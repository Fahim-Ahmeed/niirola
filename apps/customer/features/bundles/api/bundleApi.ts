
import { baseApi } from "@/store/api/baseApi";

import type {
  GetBundleResponse,
  GetBundlesResponse,
} from "../types/bundle.types";

export const bundlesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * GET BUNDLES
     * GET /bundle
     * ==========================================
     */

    getBundles: builder.query<GetBundlesResponse, void>({
      query: () => "/bundle",
      providesTags: ["Bundle"],
    }),

    /*
     * ==========================================
     * GET BUNDLE BY ID
     * GET /bundle/:id
     * ==========================================
     */

    getBundleById: builder.query<GetBundleResponse, string>({
      query: (id) => `/bundle/${id}`,
      providesTags: ["Bundle"],
    }),

    /*
     * ==========================================
     * GET BUNDLE BY SLUG
     * GET /bundle/slug/:slug
     * ==========================================
     */

    getBundleBySlug: builder.query<GetBundleResponse, string>({
      query: (slug) => `/bundle/slug/${slug}`,
      providesTags: ["Bundle"],
    }),
  }),
});

export const {
  useGetBundlesQuery,
  useGetBundleByIdQuery,
  useGetBundleBySlugQuery,
} = bundlesApi;

