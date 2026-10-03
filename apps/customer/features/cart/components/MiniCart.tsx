"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/features/cart/hooks/useCart";
import MiniCartDrawer from "./MiniCartDrawer";

export default function MiniCart() {
  const { itemCount, isLoading } = useCart();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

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
    <>
      {/* =====================================================
          FLOATING MINI CART BUTTON
      ===================================================== */}

      <div className="fixed right-4 top-[40%] z-50 -translate-y-1/2 sm:right-6">
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label={`View cart with ${itemCount} items`}
          aria-haspopup="dialog"
          aria-expanded={isDrawerOpen}
          className="
            relative
            flex
            h-12
            w-12
            cursor-pointer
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
            active:scale-95
            sm:h-14
            sm:w-14
          "
        >
          <ShoppingBag
            size={20}
            strokeWidth={1.8}
            aria-hidden="true"
            className="sm:h-[22px] sm:w-[22px]"
          />

          {/* =================================================
              CART ITEM COUNT
          ================================================= */}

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
              sm:h-5.5
              sm:min-w-5.5
            "
            style={{
              backgroundColor: "var(--color-primary)",
            }}
          >
            {itemCount}
          </span>
        </button>
      </div>

      {/* =====================================================
          RIGHT-SIDE CART DRAWER
      ===================================================== */}

      <MiniCartDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </>
  );
}
