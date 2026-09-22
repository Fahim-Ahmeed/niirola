"use client";
import { useMemo } from "react";
import { useAuth } from "@/features/auth/context/AuthContext";
import {
  useAddToCartMutation,
  useClearCartMutation,
  useGetCartQuery,
  useMergeGuestCartMutation,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "@/store/api/cartApi";
import type { AddToCartPayload, CartItem, CartProductItem } from "@/features/cart/types/cart.types";
const EMPTY_CART_ITEMS: CartItem[] = [];
/* * ========================================== * PRODUCT CART ITEM * ========================================== * * Cart এখন PRODUCT | BUNDLE support করে। * Existing customer cart UI বর্তমানে product * items নিয়ে কাজ করে। */ const isProductCartItem =
  (item: CartItem): item is CartProductItem => {
    return item.type === "PRODUCT" && item.variant != null;
  };
export function useCart() {
  const { isLoading: isAuthLoading } = useAuth();
  /* * ========================================== * GET CART * ========================================== * * Guest এবং authenticated user উভয়ের জন্য * cart fetch হবে। * * Guest cart identify করবে backend-এর * guestCartId cookie. */ const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetCartQuery(undefined, { skip: isAuthLoading });
  const [addToCartMutation, addToCartState] = useAddToCartMutation();
  const [updateCartItemMutation, updateCartItemState] = useUpdateCartItemMutation();
  const [removeCartItemMutation, removeCartItemState] = useRemoveCartItemMutation();
  const [clearCartMutation, clearCartState] = useClearCartMutation();
  const [mergeGuestCartMutation, mergeGuestCartState] = useMergeGuestCartMutation();
  const cart = data?.data;
  /* * ========================================== * RAW ITEMS * ========================================== */ const rawItems =
    cart?.items ?? EMPTY_CART_ITEMS;
  /* * ========================================== * VALID PRODUCT ITEMS * ========================================== * * Existing Cart UI product item নিয়ে কাজ করে। * * Bundle support backend-এ preserved আছে, * কিন্তু bundle-specific UI আসার আগ পর্যন্ত * product-derived calculations-এ bundle বাদ * দেওয়া হচ্ছে। */ const items =
    useMemo(() => {
      return rawItems.filter(isProductCartItem);
    }, [rawItems]);
  /* * ========================================== * TOTAL ITEM COUNT * ========================================== * * Cart count = total quantity. */ const itemCount =
    useMemo(() => {
      return rawItems.reduce((total, item) => total + item.quantity, 0);
    }, [rawItems]);
  /* * ========================================== * ITEM PRICE * ========================================== */ const getItemPrice =
    (item: CartItem) => {
      if (item.type !== "PRODUCT" || !item.variant) {
        return 0;
      }
      const { price, discountPrice } = item.variant;
      return discountPrice != null && discountPrice < price ? discountPrice : price;
    };
  /* * ========================================== * SUBTOTAL * ========================================== */ const subtotal =
    useMemo(() => {
      return items.reduce((total, item) => {
        const price = getItemPrice(item);
        return total + price * item.quantity;
      }, 0);
    }, [items]);
  /* * ========================================== * ITEM TOTAL * ========================================== */ const getItemTotal =
    (item: CartItem) => {
      return getItemPrice(item) * item.quantity;
    };
  /* * ========================================== * ADD TO CART * ========================================== */ const addToCart =
    async (payload: AddToCartPayload) => {
      return addToCartMutation(payload).unwrap();
    };
  /* * ========================================== * UPDATE QUANTITY * ========================================== */ const updateQuantity =
    async (variantId: string, quantity: number) => {
      return updateCartItemMutation({ variantId, data: { quantity } }).unwrap();
    };
  /* * ========================================== * REMOVE ITEM * ========================================== */ const removeItem =
    async (variantId: string) => {
      return removeCartItemMutation(variantId).unwrap();
    };
  /* * ========================================== * CLEAR CART * ========================================== */ const clearCart =
    async () => {
      return clearCartMutation().unwrap();
    };
  /* * ========================================== * MERGE GUEST CART * ========================================== * * Called after successful authentication. */ const mergeGuestCart =
    async () => {
      return mergeGuestCartMutation().unwrap();
    };
  return {
    /* * Cart data */ cart,
    items,
    /* * Derived values */ itemCount,
    subtotal,
    /* * Helpers */ getItemPrice,
    getItemTotal,
    /* * Actions */ addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    mergeGuestCart,
    refetch,
    /* * Cart query state */ isLoading,
    isFetching,
    error,
    /* * Auth state */ isAuthLoading,
    /* * Mutation states */ isAddingToCart: addToCartState.isLoading,
    isUpdatingCartItem: updateCartItemState.isLoading,
    isRemovingCartItem: removeCartItemState.isLoading,
    isClearingCart: clearCartState.isLoading,
    isMergingGuestCart: mergeGuestCartState.isLoading,
    /* * Mutation errors */ addToCartError: addToCartState.error,
    updateCartItemError: updateCartItemState.error,
    removeCartItemError: removeCartItemState.error,
    clearCartError: clearCartState.error,
    mergeGuestCartError: mergeGuestCartState.error,
  };
}
