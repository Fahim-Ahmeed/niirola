"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/features/cart/hooks/useCart";

export default function MiniCart() {
  const { itemCount, isLoading } = useCart();

  /*
   * Do not show MiniCart while cart data is loading.
   */
  if (isLoading) {
    return null;
  }

  /*
   * Do not show MiniCart when cart is empty.
   */
  if (itemCount === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <Link
        href="/cart"
        aria-label={`View cart with ${itemCount} items`}
        className="
          relative
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-full
          border
          border-[#E8F1EC]
          bg-white
          text-[var(--color-primary)]
          shadow-lg
          transition-all
          duration-200
          hover:-translate-y-0.5
          hover:bg-[#E8F1EC]
          hover:text-[var(--color-secondary)]
          hover:shadow-xl
        "
      >
        {/* Cart Icon */}

        <ShoppingBag size={20} strokeWidth={1.8} aria-hidden="true" />

        {/* Floating Item Count */}

        <span
          className="
            absolute
            -right-1.5
            -top-1.5
            flex
            h-5
            min-w-5
            items-center
            justify-center
            rounded-full
            px-1
            text-[10px]
            font-bold
            leading-none
            text-white
            shadow-sm
          "
          style={{
            backgroundColor: "var(--color-primary)",
          }}
        >
          {itemCount}
        </span>
      </Link>
    </div>
  );
}
