"use client";

import { useAuth } from "@/features/auth/context/AuthContext";
import {
  useAddToWishlistMutation,
  useClearWishlistMutation,
  useGetWishlistQuery,
  useRemoveFromWishlistMutation,
} from "@/store/api/wishlistApi";

export function useWishlist() {
  const { isLoading: isAuthLoading } = useAuth();

  /*
   * ==========================================
   * GET WISHLIST
   * ==========================================
   *
   * Guest + Authenticated
   *
   * The backend decides the owner:
   * - authenticated user -> user wishlist
   * - guest -> guestWishlistId cookie
   */

  const { data, isLoading, isFetching, error, refetch } = useGetWishlistQuery(undefined, {
    skip: isAuthLoading,
  });

  /*
   * ==========================================
   * MUTATIONS
   * ==========================================
   */

  const [addToWishlistMutation, addToWishlistState] = useAddToWishlistMutation();

  const [removeFromWishlistMutation, removeFromWishlistState] = useRemoveFromWishlistMutation();

  const [clearWishlistMutation, clearWishlistState] = useClearWishlistMutation();

  /*
   * ==========================================
   * WISHLIST DATA
   * ==========================================
   */

  const wishlist = data?.data;

  const items = wishlist?.items ?? [];

  /*
   * ==========================================
   * COUNTS
   * ==========================================
   *
   * itemCount:
   * Number of wishlist variants.
   *
   * productCount:
   * Number of unique products represented
   * in the wishlist.
   */

  const itemCount = items.length;

  const productCount = new Set(items.map((item) => item.product._id)).size;

  /*
   * ==========================================
   * CHECK WISHLIST
   * ==========================================
   *
   * Wishlist identity is variantId.
   *
   * Same product + different variant
   * can therefore exist as separate items.
   */

  const isInWishlist = (variantId: string) => {
    return items.some((item) => item.variant._id === variantId);
  };

  /*
   * Backward-friendly alias used by existing
   * wishlist UI components.
   */

  const isWishlisted = isInWishlist;

  /*
   * ==========================================
   * ADD TO WISHLIST
   * ==========================================
   */

  const addToWishlist = async (productId: string, variantId: string) => {
    return addToWishlistMutation({
      type: "PRODUCT",
      productId,
      variantId,
    }).unwrap();
  };

  /*
   * ==========================================
   * REMOVE FROM WISHLIST
   * ==========================================
   *
   * Remove by variantId because variant is
   * the wishlist item's identity.
   */

  const removeFromWishlist = async (variantId: string) => {
    return removeFromWishlistMutation(variantId).unwrap();
  };

  /*
   * ==========================================
   * CLEAR WISHLIST
   * ==========================================
   */

  const clearWishlist = async () => {
    return clearWishlistMutation().unwrap();
  };

  /*
   * ==========================================
   * TOGGLE WISHLIST
   * ==========================================
   */

  const toggleWishlist = async (productId: string, variantId: string) => {
    if (isInWishlist(variantId)) {
      return removeFromWishlist(variantId);
    }

    return addToWishlist(productId, variantId);
  };

  return {
    wishlist,

    /*
     * New wishlist structure
     */
    items,

    /*
     * Compatibility-style alias for code that
     * expects a collection of wishlist entries.
     */
    products: items,

    /*
     * Counts
     */
    itemCount,
    productCount,

    /*
     * Wishlist state
     */
    isInWishlist,
    isWishlisted,

    /*
     * Actions
     */
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    toggleWishlist,

    /*
     * Query controls
     */
    refetch,

    /*
     * Query state
     */
    isLoading,
    isFetching,
    error,

    /*
     * Mutation state
     */
    isAddingToWishlist: addToWishlistState.isLoading,

    isRemovingFromWishlist: removeFromWishlistState.isLoading,

    isClearingWishlist: clearWishlistState.isLoading,

    /*
     * Mutation errors
     */
    addToWishlistError: addToWishlistState.error,

    removeFromWishlistError: removeFromWishlistState.error,

    clearWishlistError: clearWishlistState.error,
  };
}
