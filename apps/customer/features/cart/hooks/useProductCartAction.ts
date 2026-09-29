
"use client";

import { useCart } from "@/features/cart/hooks/useCart";

interface AddToCartParams {
  productId: string;
  variantId: string;
  quantity?: number;
}

export function useProductCartAction() {
  const {
    items,
    addToCart,
    isAddingToCart,
    isAuthLoading,
  } = useCart();

  const isProductInCart = (
    productId: string,
    variantId: string,
  ) => {
    return items.some(
      (item) =>
        item.type === "PRODUCT" &&
        item.product._id === productId &&
        item.variant._id === variantId,
    );
  };

  const handleAddToCart = async ({
    productId,
    variantId,
    quantity = 1,
  }: AddToCartParams) => {
    if (
      isAddingToCart ||
      isAuthLoading ||
      !variantId ||
      isProductInCart(productId, variantId)
    ) {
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
    isProductInCart,
    isAddingToCart,
    isAuthLoading,
  };
}
