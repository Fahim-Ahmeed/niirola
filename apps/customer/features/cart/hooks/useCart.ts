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

import type {
  AddToCartPayload,
  CartBundleItem,
  CartItem,
  CartProductItem,
  RemoveCartItemInput,
  UpdateCartItemInput,
} from "@/features/cart/types/cart.types";

const EMPTY_CART_ITEMS: CartItem[] = [];

const isProductCartItem = (
  item: CartItem,
): item is CartProductItem => {
  return item.type === "PRODUCT" && item.variant != null;
};

const isBundleCartItem = (
  item: CartItem,
): item is CartBundleItem => {
  return item.type === "BUNDLE" && item.bundle != null;
};

const getProductEffectivePrice = (item: CartProductItem) => {
  const { price, discountPrice } = item.variant;

  return discountPrice != null && discountPrice < price
    ? discountPrice
    : price;
};

const getBundleEffectivePrice = (item: CartBundleItem) => {
  const { regularPrice, sellingPrice } = item.bundle;

  return sellingPrice < regularPrice
    ? sellingPrice
    : regularPrice;
};

export function useCart() {
  const { isLoading: isAuthLoading } = useAuth();

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetCartQuery(undefined, {
    skip: isAuthLoading,
  });

  const [addToCartMutation, addToCartState] =
    useAddToCartMutation();

  const [updateCartItemMutation, updateCartItemState] =
    useUpdateCartItemMutation();

  const [removeCartItemMutation, removeCartItemState] =
    useRemoveCartItemMutation();

  const [clearCartMutation, clearCartState] =
    useClearCartMutation();

  const [mergeGuestCartMutation, mergeGuestCartState] =
    useMergeGuestCartMutation();

  const cart = data?.data;

  const items = cart?.items ?? EMPTY_CART_ITEMS;

  const itemCount = useMemo(() => {
    return items.reduce(
      (total, item) => total + item.quantity,
      0,
    );
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((total, item) => {
      if (isProductCartItem(item)) {
        return (
          total +
          getProductEffectivePrice(item) * item.quantity
        );
      }

      if (isBundleCartItem(item)) {
        return (
          total +
          getBundleEffectivePrice(item) * item.quantity
        );
      }

      return total;
    }, 0);
  }, [items]);

  const getItemPrice = (item: CartItem) => {
    if (isProductCartItem(item)) {
      return getProductEffectivePrice(item);
    }

    if (isBundleCartItem(item)) {
      return getBundleEffectivePrice(item);
    }

    return 0;
  };

  const getItemTotal = (item: CartItem) => {
    return getItemPrice(item) * item.quantity;
  };

  const isProductInCart = (
    productId: string,
    variantId: string,
  ) => {
    return items.some(
      (item) =>
        isProductCartItem(item) &&
        item.product._id === productId &&
        item.variant._id === variantId,
    );
  };

  const isBundleInCart = (bundleId: string) => {
    return items.some(
      (item) =>
        isBundleCartItem(item) &&
        item.bundle._id === bundleId,
    );
  };

  const addToCart = async (payload: AddToCartPayload) => {
    return addToCartMutation(payload).unwrap();
  };

  const updateQuantity = async (
    item: UpdateCartItemInput,
    quantity: number,
  ) => {
    return updateCartItemMutation({
      item,
      data: {
        quantity,
      },
    }).unwrap();
  };

  const removeItem = async (
    item: RemoveCartItemInput,
  ) => {
    return removeCartItemMutation(item).unwrap();
  };

  const clearCart = async () => {
    return clearCartMutation().unwrap();
  };

  const mergeGuestCart = async () => {
    return mergeGuestCartMutation().unwrap();
  };

  return {
    cart,

    /*
     * All cart items:
     * PRODUCT + BUNDLE
     */
    items,

    itemCount,
    subtotal,

    getItemPrice,
    getItemTotal,

    isProductInCart,
    isBundleInCart,

    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    mergeGuestCart,

    refetch,

    isLoading,
    isFetching,
    error,
    isAuthLoading,

    isAddingToCart: addToCartState.isLoading,
    isUpdatingCartItem: updateCartItemState.isLoading,
    isRemovingCartItem: removeCartItemState.isLoading,
    isClearingCart: clearCartState.isLoading,
    isMergingGuestCart: mergeGuestCartState.isLoading,

    addToCartError: addToCartState.error,
    updateCartItemError: updateCartItemState.error,
    removeCartItemError: removeCartItemState.error,
    clearCartError: clearCartState.error,
    mergeGuestCartError: mergeGuestCartState.error,
  };
}
