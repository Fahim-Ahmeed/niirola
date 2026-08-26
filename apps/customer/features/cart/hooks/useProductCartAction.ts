"use client";

import { useRouter } from "next/navigation";

import { useCart } from "@/features/cart/hooks/useCart";
import { useAuth } from "@/features/auth/context/AuthContext";

interface AddToCartParams {
  productId: string;
  variantId: string;
  quantity?: number;
}

export function useProductCartAction() {
  const router = useRouter();

  const { user, isLoading: isAuthLoading } = useAuth();
  const { addToCart, isAddingToCart } = useCart();

  const handleAddToCart = async ({ productId, variantId, quantity = 1 }: AddToCartParams) => {
    if (isAddingToCart || isAuthLoading) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    try {
      await addToCart({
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
