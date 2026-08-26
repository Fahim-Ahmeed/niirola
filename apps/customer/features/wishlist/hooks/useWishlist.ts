"use client";

import { useAuth } from "@/features/auth/context/AuthContext";
import {
  useAddToWishlistMutation,
  useClearWishlistMutation,
  useGetWishlistQuery,
  useRemoveFromWishlistMutation,
} from "@/store/api/wishlistApi";

export function useWishlist() {
  const { user, isLoading: isAuthLoading } = useAuth();

  const { data, isLoading, isFetching, error, refetch } = useGetWishlistQuery(undefined, {
    skip: isAuthLoading || !user,
  });

  const [addToWishlistMutation, addToWishlistState] = useAddToWishlistMutation();

  const [removeFromWishlistMutation, removeFromWishlistState] = useRemoveFromWishlistMutation();

  const [clearWishlistMutation, clearWishlistState] = useClearWishlistMutation();

  const wishlist = data?.data;

  const products = wishlist?.products ?? [];

  const itemCount = products.length;

  const isInWishlist = (productId: string) => {
    return products.some((product) => product._id === productId);
  };

  const isWishlisted = isInWishlist;

  const addToWishlist = async (productId: string) => {
    return addToWishlistMutation({
      productId,
    }).unwrap();
  };

  const removeFromWishlist = async (productId: string) => {
    return removeFromWishlistMutation(productId).unwrap();
  };

  const clearWishlist = async () => {
    return clearWishlistMutation().unwrap();
  };

  const toggleWishlist = async (productId: string) => {
    if (isInWishlist(productId)) {
      return removeFromWishlist(productId);
    }

    return addToWishlist(productId);
  };

  return {
    wishlist,
    products,

    itemCount,
    productCount: itemCount,

    isInWishlist,
    isWishlisted,

    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    toggleWishlist,

    refetch,

    isLoading,
    isFetching,
    error,

    isAddingToWishlist: addToWishlistState.isLoading,
    isRemovingFromWishlist: removeFromWishlistState.isLoading,
    isClearingWishlist: clearWishlistState.isLoading,

    addToWishlistError: addToWishlistState.error,
    removeFromWishlistError: removeFromWishlistState.error,
    clearWishlistError: clearWishlistState.error,
  };
}
