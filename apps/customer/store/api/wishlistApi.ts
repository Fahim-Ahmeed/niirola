import { baseApi } from "./baseApi";

import type {
  GetWishlistResponse,
  AddToWishlistPayload,
  AddToWishlistResponse,
  RemoveFromWishlistResponse,
  ClearWishlistResponse,
} from "@/features/wishlist/types/wishlist.types";

export const wishlistApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * GET WISHLIST
     * GET /wishlist
     * ==========================================
     */

    getWishlist: builder.query<GetWishlistResponse, void>({
      query: () => "/wishlist",
      providesTags: ["Wishlist"],
    }),

    /*
     * ==========================================
     * ADD TO WISHLIST
     * POST /wishlist/products
     * ==========================================
     */

    addToWishlist: builder.mutation<AddToWishlistResponse, AddToWishlistPayload>({
      query: (body) => ({
        url: "/wishlist/products",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Wishlist"],
    }),

    /*
     * ==========================================
     * REMOVE FROM WISHLIST
     * DELETE /wishlist/products/:productId
     * ==========================================
     */

    removeFromWishlist: builder.mutation<RemoveFromWishlistResponse, string>({
      query: (productId) => ({
        url: `/wishlist/products/${productId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),

    /*
     * ==========================================
     * CLEAR WISHLIST
     * DELETE /wishlist
     * ==========================================
     */

    clearWishlist: builder.mutation<ClearWishlistResponse, void>({
      query: () => ({
        url: "/wishlist",
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
  useClearWishlistMutation,
} = wishlistApi;
