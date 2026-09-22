import { baseApi } from "./baseApi";

import type {
  AddToCartPayload,
  AddToCartResponse,
  ClearCartResponse,
  GetCartResponse,
  MergeGuestCartResponse,
  RemoveCartItemResponse,
  UpdateCartItemPayload,
  UpdateCartItemResponse,
} from "@/features/cart/types/cart.types";

export const cartApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCart: builder.query<GetCartResponse, void>({
      query: () => ({
        url: "/cart",
        method: "GET",
      }),
      providesTags: ["Cart"],
    }),

    addToCart: builder.mutation<AddToCartResponse, AddToCartPayload>({
      query: (body) => ({
        url: "/cart/items",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Cart"],
    }),

    updateCartItem: builder.mutation<
      UpdateCartItemResponse,
      {
        variantId: string;
        data: UpdateCartItemPayload;
      }
    >({
      query: ({ variantId, data }) => ({
        url: `/cart/items/${variantId}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Cart"],
    }),

    removeCartItem: builder.mutation<RemoveCartItemResponse, string>({
      query: (variantId) => ({
        url: `/cart/items/${variantId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),

    clearCart: builder.mutation<ClearCartResponse, void>({
      query: () => ({
        url: "/cart",
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),

    mergeGuestCart: builder.mutation<MergeGuestCartResponse, void>({
      query: () => ({
        url: "/cart/merge",
        method: "POST",
      }),
      invalidatesTags: ["Cart"],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
  useMergeGuestCartMutation,
} = cartApi;
