"use client";

import { ShoppingBag, Zap } from "lucide-react";

interface ProductPurchaseActionsProps {
  isOutOfStock: boolean;
  isAuthLoading: boolean;
  isAddingToCart: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export default function ProductPurchaseActions({
  isOutOfStock,
  isAuthLoading,
  isAddingToCart,
  onAddToCart,
  onBuyNow,
}: ProductPurchaseActionsProps) {
  const isDisabled = isOutOfStock || isAddingToCart || isAuthLoading;

  return (
    <div className="mt-7 grid w-full gap-3 sm:grid-cols-2">
      {/* ADD TO CART */}

      <button
        type="button"
        onClick={onAddToCart}
        disabled={isDisabled}
        className="
          flex
          w-full
          cursor-pointer
          items-center
          justify-center
          gap-2
          rounded-xl
          border
          border-[#2F6B4F]
          bg-[#2F6B4F]
          px-5
          py-3.5
          text-sm
          font-medium
          text-white
          transition-all
          duration-200
          hover:bg-[#24543E]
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
        className="
          flex
          w-full
          items-center
          justify-center
          gap-2
          rounded-xl
          border
          border-[#164536]
          bg-[#164536]
          px-5
          py-3.5
          text-sm
          font-medium
          text-white
          transition-all
          duration-200
          hover:bg-[#0F382B]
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
