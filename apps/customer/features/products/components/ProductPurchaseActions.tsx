"use client";

import { ShoppingBag, Zap } from "lucide-react";

interface ProductPurchaseActionsProps {
  isOutOfStock: boolean;
  isAuthLoading: boolean;
  isAddingToCart: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
  buttonBackgroundColor?: string | null;
  buttonTextColor?: string | null;
}

export default function ProductPurchaseActions({
  isOutOfStock,
  isAuthLoading,
  isAddingToCart,
  onAddToCart,
  onBuyNow,
  buttonBackgroundColor,
  buttonTextColor,
}: ProductPurchaseActionsProps) {
  const isDisabled = isOutOfStock || isAddingToCart || isAuthLoading;

  const addToCartButtonStyle = {
    backgroundColor: buttonBackgroundColor ?? "var(--color-button)",
    color: buttonTextColor ?? "#ffffff",
    borderColor: buttonBackgroundColor ?? "var(--color-primary)",
  };

  const buyNowButtonStyle = {
    backgroundColor: buttonBackgroundColor ?? "var(--color-secondary)",
    color: buttonTextColor ?? "#ffffff",
    borderColor: buttonBackgroundColor ?? "var(--color-secondary)",
  };

  return (
    <div className="mt-7 grid w-full gap-3 sm:grid-cols-2">
      {/* ADD TO CART */}

      <button
        type="button"
        onClick={onAddToCart}
        disabled={isDisabled}
        style={addToCartButtonStyle}
        className="
          flex
          w-full
          cursor-pointer
          items-center
          justify-center
          gap-2
          rounded-xl
          border
          px-5
          py-3.5
          text-sm
          font-medium
          transition-all
          duration-200
          hover:opacity-90
          disabled:cursor-not-allowed
          disabled:border-[#D4DCD6]
          disabled:bg-[#E6EBE7]
          disabled:text-[#6F8075]
        "
      >
        <ShoppingBag size={18} strokeWidth={1.8} />

        {isOutOfStock
          ? "Out of Stock"
          : isAuthLoading
            ? "Checking..."
            : isAddingToCart
              ? "Adding..."
              : "Add to Cart"}
      </button>

      {/* BUY NOW */}

      <button
        type="button"
        onClick={onBuyNow}
        disabled={isDisabled}
        style={buyNowButtonStyle}
        className="
          flex
          w-full
          items-center
          justify-center
          gap-2
          rounded-xl
          border
          px-5
          py-3.5
          text-sm
          font-medium
          transition-all
          duration-200
          hover:opacity-90
          disabled:cursor-not-allowed
          disabled:border-[#D4DCD6]
          disabled:bg-[#E6EBE7]
          disabled:text-[#6F8075]
        "
      >
        <Zap size={18} strokeWidth={1.8} />
        Buy Now
      </button>
    </div>
  );
}
