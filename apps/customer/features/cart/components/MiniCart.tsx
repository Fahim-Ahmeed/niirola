"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/features/cart/hooks/useCart";
import MiniCartDrawer from "./MiniCartDrawer";

export default function MiniCart() {
  const { itemCount, subtotal, isLoading } = useCart();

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

  /*
   * Format subtotal for display.
   *
   * Example:
   * 1250       -> ৳1,250
   * 1250.5     -> ৳1,250.50
   */
  const formattedSubtotal = new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(subtotal);

  return (
    <>
      {/* =====================================================
          FLOATING MINI CART
      ===================================================== */}

      <div
        className="
          fixed
          right-3
          top-[60%]
          z-50
          -translate-y-1/2
          sm:right-5
        "
      >
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label={`View cart with ${itemCount} items. Total ৳${formattedSubtotal}`}
          aria-haspopup="dialog"
          aria-expanded={isDrawerOpen}
          className="
            group
            flex
            w-[58px]
            flex-col
            items-center
            rounded-2xl
            border
            border-[#E8F1EC]
            bg-white
            px-1.5
            pb-2
            pt-2
            text-[var(--color-primary)]
            shadow-lg
            transition-all
            duration-200
            hover:-translate-y-0.5
            hover:shadow-xl
            active:scale-95
            sm:w-[68px]
            sm:rounded-2xl
            sm:px-2
            sm:pb-2.5
            sm:pt-2.5
          "
        >
          {/* =================================================
              CART ICON
          ================================================= */}

          <span
            className="
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              transition-colors
              duration-200
              group-hover:bg-[#E8F1EC]
              sm:h-11
              sm:w-11
            "
          >
            <ShoppingBag
              size={20}
              strokeWidth={1.8}
              aria-hidden="true"
              className="sm:h-[22px] sm:w-[22px]"
            />

            {/* ===============================================
                CART ITEM COUNT
            =============================================== */}

            <span
              className="
                absolute
                -right-1
                -top-1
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
          </span>

          {/* =================================================
              CART TOTAL
          ================================================= */}

          <span
            className="
              mt-1
              max-w-full
              truncate
              text-[10px]
              font-bold
              leading-tight
              text-[var(--color-secondary)]
              sm:mt-1.5
              sm:text-[11px]
            "
          >
            ৳{formattedSubtotal}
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
