"use client";

import { useCart } from "@/features/cart/hooks/useCart";

interface AddToCartParams {
  productId: string;
  variantId: string;
  quantity?: number;
}

export function useProductCartAction() {
  const { addToCart, isAddingToCart, isAuthLoading } = useCart();

  const handleAddToCart = async ({ productId, variantId, quantity = 1 }: AddToCartParams) => {
    if (isAddingToCart || isAuthLoading) {
      return;
    }

    try {
      await addToCart({
        type: "PRODUCT",
        productId,
        variantId,
        quantity,
      });
    } catch (error: unknown) {
      console.error("FAILED TO ADD TO CART:", error);
    }
  };

  return {
    handleAddToCart,
    isAddingToCart,
    isAuthLoading,
  };
}
