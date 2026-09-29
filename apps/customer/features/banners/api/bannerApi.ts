import { baseApi } from "@/store/api/baseApi";

import type {
  BannerPlacement,
  GetBannersResponse,
  GetBannerBySlugResponse,
} from "../types/banner.types";

export const bannerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBanners: builder.query<
      GetBannersResponse,
      BannerPlacement | void
    >({
      query: (placement) => ({
        url: "/banners",
        params: placement
          ? { placement }
          : undefined,
      }),
      providesTags: ["Banners"],
    }),

    getBannerBySlug: builder.query<
      GetBannerBySlugResponse,
      string
    >({
      query: (slug) => ({
        url: `/banners/slug/${encodeURIComponent(slug)}`,
      }),
      providesTags: ["Banners"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetBannersQuery,
  useGetBannerBySlugQuery,
} = bannerApi;