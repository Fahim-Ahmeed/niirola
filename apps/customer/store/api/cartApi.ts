
import { baseApi } from "./baseApi";

import type {
  AddToCartPayload,
  AddToCartResponse,
  ClearCartResponse,
  GetCartResponse,
  MergeGuestCartResponse,
  RemoveCartItemInput,
  RemoveCartItemResponse,
  UpdateCartItemInput,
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
        item: UpdateCartItemInput;
        data: UpdateCartItemPayload;
      }
    >({
      query: ({ item, data }) => {
        if (item.type === "PRODUCT") {
          return {
            url: `/cart/items/${item.variantId}`,
            method: "PATCH",
            body: data,
          };
        }

        return {
          url: `/cart/items/${item.bundleId}`,
          method: "PATCH",
          body: {
            ...data,
            type: "BUNDLE",
            bundleId: item.bundleId,
          },
        };
      },
      invalidatesTags: ["Cart"],
    }),

    removeCartItem: builder.mutation<
      RemoveCartItemResponse,
      RemoveCartItemInput
    >({
      query: (item) => {
        if (item.type === "PRODUCT") {
          return {
            url: `/cart/items/${item.variantId}`,
            method: "DELETE",
          };
        }

        return {
          url: `/cart/items/${item.bundleId}`,
          method: "DELETE",
          body: {
            type: "BUNDLE",
            bundleId: item.bundleId,
          },
        };
      },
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
