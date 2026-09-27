import { baseApi } from "./baseApi";

import type {
  Brand,
} from "@/features/brands/types/brand.types";

export type GetBrandsResponse = {
  success: boolean;
  message?: string;
  data: Brand[];
};

export type GetBrandResponse = {
  success: boolean;
  message?: string;
  data: Brand;
};

export const brandApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBrands: builder.query<Brand[], void>({
      query: () => "/brands",

      transformResponse: (response: GetBrandsResponse) =>
        response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((brand) => ({
                type: "Brand" as const,
                id: brand._id,
              })),
              {
                type: "Brand" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Brand" as const,
                id: "LIST",
              },
            ],
    }),

    getBrandBySlug: builder.query<Brand, string>({
      query: (slug) => `/brands/slug/${slug}`,

      transformResponse: (response: GetBrandResponse) =>
        response.data,

      providesTags: (_result, _error, slug) => [
        {
          type: "Brand" as const,
          id: slug,
        },
      ],
    }),

    getBrandById: builder.query<Brand, string>({
      query: (id) => `/brands/${id}`,

      transformResponse: (response: GetBrandResponse) =>
        response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Brand" as const,
          id,
        },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetBrandsQuery,
  useGetBrandBySlugQuery,
  useGetBrandByIdQuery,
} = brandApi;