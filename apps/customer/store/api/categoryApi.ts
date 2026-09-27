import { baseApi } from "./baseApi";


import type {
  Category,
} from "@/features/categories/types/category.types";

interface CategoriesResponse {
  success: boolean;
  data: Category[];
}

interface CategoryResponse {
  success: boolean;
  data: Category;
}

export const categoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => "/categories",
      transformResponse: (response: CategoriesResponse) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((category) => ({
                type: "Category" as const,
                id: category._id,
              })),
              {
                type: "Category" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Category" as const,
                id: "LIST",
              },
            ],
    }),

    getCategoryBySlug: builder.query<Category, string>({
      query: (slug) => `/categories/slug/${slug}`,
      transformResponse: (response: CategoryResponse) => response.data,

      providesTags: (_result, _error, slug) => [
        {
          type: "Category" as const,
          id: slug,
        },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetCategoriesQuery,
  useGetCategoryBySlugQuery,
} = categoryApi;