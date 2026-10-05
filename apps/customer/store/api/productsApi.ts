
import { baseApi } from "./baseApi";

import type {
  GetProductResponse,
  GetProductsResponse,
} from "@/features/products/types/product.types";

export type ProductSort =
  | "featured"
  | "newest"
  | "price_asc"
  | "price_desc"
  | "rating"
  | "best_selling";
export type ProductSuggestion = {
  type: "product";
  id: string;
  name: string;
  slug: string;
  image?: string;
};

export type BrandSuggestion = {
  type: "brand";
  id: string;
  name: string;
  slug: string;
  image?: string;
};

export type CategorySuggestion = {
  type: "category";
  id: string;
  name: string;
  slug: string;
  image?: string;
};

export type ProductSuggestionsResponse = {
  success: boolean;
  data: {
    products: ProductSuggestion[];
    brands: BrandSuggestion[];
    categories: CategorySuggestion[];
  };
};
export type ProductFilters = {
  search?: string;

  category?: string;

  brand?: string;

  minPrice?: number;

  maxPrice?: number;

  minRating?: number;

  inStock?: boolean;

  discount?: boolean;

  condition?: "new" | "box_packed";

  sort?: ProductSort;

  page?: number;

  limit?: number;

  attribute?: Record<string, string>;
};

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * GET PRODUCTS
     *
     * GET /product
     *
     * Existing usage remains supported:
     *
     * useGetProductsQuery()
     *
     * Optional filters can now also be passed:
     *
     * useGetProductsQuery({
     *   category: "face-care",
     *   sort: "price_asc",
     * })
     * ==========================================
     */

    getProductSuggestions: builder.query<
  ProductSuggestionsResponse,
  string
>({
  query: (query) => ({
    url: "/product/suggestions",
    params: {
      q: query,
    },
  }),
}),

    getProducts: builder.query<
      GetProductsResponse,
      ProductFilters | void
    >({
      query: (filters) => ({
        url: "/product",

        params: {
          ...(filters?.search
            ? { search: filters.search }
            : {}),

          ...(filters?.category
            ? { category: filters.category }
            : {}),

          ...(filters?.brand
            ? { brand: filters.brand }
            : {}),

          ...(filters?.minPrice !== undefined
            ? { minPrice: filters.minPrice }
            : {}),

          ...(filters?.maxPrice !== undefined
            ? { maxPrice: filters.maxPrice }
            : {}),

          ...(filters?.minRating !== undefined
            ? { minRating: filters.minRating }
            : {}),

          ...(filters?.inStock !== undefined
            ? { inStock: String(filters.inStock) }
            : {}),

          ...(filters?.discount !== undefined
            ? { discount: String(filters.discount) }
            : {}),

          ...(filters?.condition
            ? { condition: filters.condition }
            : {}),

          ...(filters?.sort
            ? { sort: filters.sort }
            : {}),

          ...(filters?.page !== undefined
            ? { page: filters.page }
            : {}),

          ...(filters?.limit !== undefined
            ? { limit: filters.limit }
            : {}),

          ...(filters?.attribute
            ? { attribute: JSON.stringify(filters.attribute) }
            : {}),
        },
      }),

      providesTags: ["Product"],
    }),


    /*
     * ==========================================
     * GET FILTERED PRODUCTS
     *
     * Existing endpoint kept for backward
     * compatibility with Category / Brand pages.
     *
     * GET /product?category=face-care
     * GET /product?brand=maybelline
     *
     * Also supports all ProductFilters.
     * ==========================================
     */

    getFilteredProducts: builder.query<
      GetProductsResponse,
      ProductFilters
    >({
      query: (filters) => ({
        url: "/product",

        params: {
          ...(filters.search
            ? { search: filters.search }
            : {}),

          ...(filters.category
            ? { category: filters.category }
            : {}),

          ...(filters.brand
            ? { brand: filters.brand }
            : {}),

          ...(filters.minPrice !== undefined
            ? { minPrice: filters.minPrice }
            : {}),

          ...(filters.maxPrice !== undefined
            ? { maxPrice: filters.maxPrice }
            : {}),

          ...(filters.minRating !== undefined
            ? { minRating: filters.minRating }
            : {}),

          ...(filters.inStock !== undefined
            ? { inStock: String(filters.inStock) }
            : {}),

          ...(filters.discount !== undefined
            ? { discount: String(filters.discount) }
            : {}),

          ...(filters.condition
            ? { condition: filters.condition }
            : {}),

          ...(filters.sort
            ? { sort: filters.sort }
            : {}),

          ...(filters.page !== undefined
            ? { page: filters.page }
            : {}),

          ...(filters.limit !== undefined
            ? { limit: filters.limit }
            : {}),

          ...(filters.attribute
            ? { attribute: JSON.stringify(filters.attribute) }
            : {}),
        },
      }),

      providesTags: ["Product"],
    }),

    /*
     * ==========================================
     * GET PRODUCT BY ID
     *
     * GET /product/:id
     *
     * Existing response shape unchanged.
     * ==========================================
     */

    getProductById: builder.query<GetProductResponse, string>({
      query: (id) => `/product/${id}`,

      providesTags: ["Product"],
    }),

    /*
     * ==========================================
     * GET PRODUCT BY SLUG
     *
     * GET /product/slug/:slug
     *
     * Existing response shape unchanged.
     * ==========================================
     */

    getProductBySlug: builder.query<GetProductResponse, string>({
      query: (slug) => `/product/slug/${slug}`,

      providesTags: ["Product"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetProductsQuery,
  useGetFilteredProductsQuery,
  useGetProductByIdQuery,
  useGetProductBySlugQuery,
  useGetProductSuggestionsQuery,
} = productsApi;
