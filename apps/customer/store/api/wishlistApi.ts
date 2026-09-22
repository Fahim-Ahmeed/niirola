import { baseApi } from "./baseApi";

import type {
  GetWishlistResponse,
  AddToWishlistPayload,
  AddToWishlistResponse,
  RemoveFromWishlistResponse,
  ClearWishlistResponse,
  MergeGuestWishlistResponse,
} from "@/features/wishlist/types/wishlist.types";

export const wishlistApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ==========================================
     * GET WISHLIST
     * GET /wishlist
     *
     * Guest + Authenticated
     * ==========================================
     */

    getWishlist: builder.query<GetWishlistResponse, void>({
      query: () => "/wishlist",
      providesTags: ["Wishlist"],
    }),

    /*
     * ==========================================
     * ADD TO WISHLIST
     * POST /wishlist/items
     *
     * Guest + Authenticated
     * ==========================================
     */

    addToWishlist: builder.mutation<AddToWishlistResponse, AddToWishlistPayload>({
      query: (body) => ({
        url: "/wishlist/items",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Wishlist"],
    }),

    /*
     * ==========================================
     * REMOVE FROM WISHLIST
     * DELETE /wishlist/items/:variantId
     *
     * Guest + Authenticated
     * ==========================================
     */

    removeFromWishlist: builder.mutation<RemoveFromWishlistResponse, string>({
      query: (variantId) => ({
        url: `/wishlist/items/${variantId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),

    /*
     * ==========================================
     * CLEAR WISHLIST
     * DELETE /wishlist
     *
     * Guest + Authenticated
     * ==========================================
     */

    clearWishlist: builder.mutation<ClearWishlistResponse, void>({
      query: () => ({
        url: "/wishlist",
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),

    /*
     * ==========================================
     * MERGE GUEST WISHLIST
     * POST /wishlist/merge
     *
     * Authenticated only
     *
     * Called after successful login.
     * Backend reads guestWishlistId from
     * the HttpOnly cookie.
     * ==========================================
     */

    mergeGuestWishlist: builder.mutation<MergeGuestWishlistResponse, void>({
      query: () => ({
        url: "/wishlist/merge",
        method: "POST",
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
  useMergeGuestWishlistMutation,
} = wishlistApi;
