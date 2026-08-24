import { baseApi } from "./baseApi";

import type {
  GetCartResponse,
  AddToCartPayload,
  UpdateCartItemPayload,
  UpdateCartItemResponse,
  RemoveCartItemResponse,
  ClearCartResponse,
} from "@/features/cart/types/cart.types";

export const cartApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * GET CART
     * GET /cart
     * ==========================================
     */

    getCart: builder.query<GetCartResponse, void>({
      query: () => "/cart",
      providesTags: ["Cart"],
    }),

    /*
     * ==========================================
     * ADD TO CART
     * POST /cart/items
     * ==========================================
     */

    addToCart: builder.mutation<GetCartResponse, AddToCartPayload>({
      query: (body) => ({
        url: "/cart/items",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Cart"],
    }),

    /*
     * ==========================================
     * UPDATE CART ITEM
     * PATCH /cart/items/:variantId
     * ==========================================
     */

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

    /*
     * ==========================================
     * REMOVE CART ITEM
     * DELETE /cart/items/:variantId
     * ==========================================
     */

    removeCartItem: builder.mutation<RemoveCartItemResponse, string>({
      query: (variantId) => ({
        url: `/cart/items/${variantId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),

    /*
     * ==========================================
     * CLEAR CART
     * DELETE /cart
     * ==========================================
     */

    clearCart: builder.mutation<ClearCartResponse, void>({
      query: () => ({
        url: "/cart",
        method: "DELETE",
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
} = cartApi;
