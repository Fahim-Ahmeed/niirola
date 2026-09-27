
import { baseApi } from "@/store/api/baseApi";

import type {
  BannerPlacement,
  GetBannersResponse,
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
          ? {
              placement,
            }
          : undefined,
      }),
      providesTags: ["Banners"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetBannersQuery,
} = bannerApi;

