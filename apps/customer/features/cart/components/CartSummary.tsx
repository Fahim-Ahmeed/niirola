"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface CartSummaryProps {
  itemCount: number;
  subtotal: number;
  isLoading?: boolean;
}

export default function CartSummary({ itemCount, subtotal, isLoading = false }: CartSummaryProps) {
  return (
    <aside
      className="
        rounded-2xl
        border
        border-[#E8ECE8]
        bg-[#F8F6F3]
        p-5
        sm:p-6
      "
    >
      {/* ==========================================
          TITLE
      ========================================== */}

      <h2 className="text-lg font-semibold text-[#1F2923]">Order Summary</h2>

      {/* ==========================================
          SUMMARY
      ========================================== */}

      <div className="mt-5 space-y-4">
        {/* Items */}

        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-[#6F8075]">Items ({itemCount})</span>

          <span className="font-medium text-[#334139]">৳{subtotal.toLocaleString("en-BD")}</span>
        </div>

        {/* Delivery */}

        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-[#6F8075]">Delivery</span>

          <span className="text-xs font-medium text-[#7A8A80]">Calculated at checkout</span>
        </div>

        {/* Divider */}

        <div className="border-t border-[#DDE4DE]" />

        {/* Subtotal */}

        <div className="flex items-center justify-between gap-4">
          <span className="text-base font-semibold text-[#334139]">Subtotal</span>

          <span className="text-xl font-semibold text-[#2F6B4F]">
            ৳{subtotal.toLocaleString("en-BD")}
          </span>
        </div>
      </div>

      {/* ==========================================
          CHECKOUT BUTTON
      ========================================== */}

      <Link
        href="/checkout"
        aria-disabled={isLoading || itemCount === 0}
        className={`
          mt-6
          flex
          w-full
          items-center
          justify-center
          gap-2
          rounded-xl
          bg-[#2F6B4F]
          px-5
          py-3.5
          text-sm
          font-medium
          text-white
          transition-colors
          hover:bg-[#24543E]
          ${isLoading || itemCount === 0 ? "pointer-events-none cursor-not-allowed opacity-60" : ""}
        `}
      >
        Proceed to Checkout
        <ArrowRight size={17} strokeWidth={1.8} />
      </Link>

      {/* ==========================================
          NOTE
      ========================================== */}

      <p className="mt-3 text-center text-xs leading-5 text-[#7A8A80]">
        Delivery charge will be calculated based on your shipping address.
      </p>
    </aside>
  );
}
