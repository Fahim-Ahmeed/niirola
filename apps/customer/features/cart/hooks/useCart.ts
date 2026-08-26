"use client";

import { useMemo } from "react";
import { useAuth } from "@/features/auth/context/AuthContext";
import {
  useAddToCartMutation,
  useClearCartMutation,
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "@/store/api/cartApi";

import type { AddToCartPayload, CartItem } from "@/features/cart/types/cart.types";

const EMPTY_CART_ITEMS: CartItem[] = [];

/*
 * ==========================================
 * VALID CART ITEM
 * ==========================================
 *
 * Backend থেকে যদি কোনো cart item-এর variant
 * null আসে, সেটি usable cart item নয়।
 */
const isValidCartItem = (
  item: CartItem
): item is CartItem & {
  variant: NonNullable<CartItem["variant"]>;
} => {
  return item.variant != null;
};

export function useCart() {
  const { user, isLoading: isAuthLoading } = useAuth();

  const { data, isLoading, isFetching, error, refetch } = useGetCartQuery(undefined, {
    skip: isAuthLoading || !user,
  });
  const [addToCartMutation, addToCartState] = useAddToCartMutation();

  const [updateCartItemMutation, updateCartItemState] = useUpdateCartItemMutation();

  const [removeCartItemMutation, removeCartItemState] = useRemoveCartItemMutation();

  const [clearCartMutation, clearCartState] = useClearCartMutation();

  const cart = data?.data;

  /*
   * ==========================================
   * RAW ITEMS
   * ==========================================
   */

  const rawItems = cart?.items ?? EMPTY_CART_ITEMS;

  /*
   * ==========================================
   * VALID ITEMS
   * ==========================================
   *
   * variant null হলে item বাদ যাবে।
   */
  const items = useMemo(() => {
    return rawItems.filter(isValidCartItem);
  }, [rawItems]);

  /*
   * ==========================================
   * TOTAL ITEM COUNT
   * ==========================================
   */

  const itemCount = useMemo(() => {
    return items.reduce((total, item) => total + item.quantity, 0);
  }, [items]);

  /*
   * ==========================================
   * ITEM PRICE
   * ==========================================
   */

  const getItemPrice = (item: CartItem) => {
    /*
     * Safety guard
     */
    if (!item.variant) {
      return 0;
    }

    const { price, discountPrice } = item.variant;

    return discountPrice != null && discountPrice < price ? discountPrice : price;
  };

  /*
   * ==========================================
   * SUBTOTAL
   * ==========================================
   */

  const subtotal = useMemo(() => {
    return items.reduce((total, item) => {
      const price = getItemPrice(item);

      return total + price * item.quantity;
    }, 0);
  }, [items]);

  /*
   * ==========================================
   * ITEM TOTAL
   * ==========================================
   */

  const getItemTotal = (item: CartItem) => {
    return getItemPrice(item) * item.quantity;
  };

  /*
   * ==========================================
   * ADD TO CART
   * ==========================================
   */

  const addToCart = async (payload: AddToCartPayload) => {
    return addToCartMutation(payload).unwrap();
  };

  /*
   * ==========================================
   * UPDATE QUANTITY
   * ==========================================
   */

  const updateQuantity = async (variantId: string, quantity: number) => {
    return updateCartItemMutation({
      variantId,
      data: {
        quantity,
      },
    }).unwrap();
  };

  /*
   * ==========================================
   * REMOVE ITEM
   * ==========================================
   */

  const removeItem = async (variantId: string) => {
    return removeCartItemMutation(variantId).unwrap();
  };

  /*
   * ==========================================
   * CLEAR CART
   * ==========================================
   */

  const clearCart = async () => {
    return clearCartMutation().unwrap();
  };

  return {
    /*
     * Cart data
     */
    cart,
    items,

    /*
     * Derived values
     */
    itemCount,
    subtotal,

    /*
     * Helpers
     */
    getItemPrice,
    getItemTotal,

    /*
     * Actions
     */
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    refetch,

    /*
     * Cart query state
     */
    isLoading,
    isFetching,
    error,

    /*
     * Mutation states
     */
    isAddingToCart: addToCartState.isLoading,

    isUpdatingCartItem: updateCartItemState.isLoading,

    isRemovingCartItem: removeCartItemState.isLoading,

    isClearingCart: clearCartState.isLoading,

    /*
     * Mutation errors
     */
    addToCartError: addToCartState.error,

    updateCartItemError: updateCartItemState.error,

    removeCartItemError: removeCartItemState.error,

    clearCartError: clearCartState.error,
  };
}
