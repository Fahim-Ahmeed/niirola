
"use client";

import { useCart } from "@/features/cart/hooks/useCart";

interface AddBundleToCartParams {
  bundleId: string;
  quantity?: number;
}

export function useBundleCartAction() {
  const {
    addToCart,
    isBundleInCart,
    isAddingToCart,
    isAuthLoading,
  } = useCart();

  const handleAddToCart = async ({
    bundleId,
    quantity = 1,
  }: AddBundleToCartParams) => {
    if (isAddingToCart || isAuthLoading) return;

    try {
      await addToCart({
        type: "BUNDLE",
        bundleId,
        quantity,
      });
    } catch (error: unknown) {
      console.error("FAILED TO ADD BUNDLE TO CART:", error);
    }
  };

  return {
    handleAddToCart,
    isBundleInCart,
    isAddingToCart,
    isAuthLoading,
  };
}
