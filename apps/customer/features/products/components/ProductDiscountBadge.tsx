
"use client";

import type { ProductVariant } from "@/features/products/types/product.types";
import { getProductPricing } from "@/utils/pricing";

interface ProductDiscountBadgeProps {
  variant?: ProductVariant;
  backgroundColor?: string | null;
  textColor?: string | null;
}

export default function ProductDiscountBadge({
  variant,
  backgroundColor,
  textColor,
}: ProductDiscountBadgeProps) {
  const {
    hasDiscount,
    discountPercentage,
  } = getProductPricing(variant);

  if (!hasDiscount) {
    return null;
  }

  return (
    <span
      className="
        absolute
        left-2
        top-2
        z-10
        rounded-md
        bg-[var(--color-primary)]
        px-2
        py-1
        text-[10px]
        font-semibold
        leading-none
        text-white
      "
      style={{
        backgroundColor:
          backgroundColor ?? undefined,
        color: textColor ?? undefined,
      }}
    >
      {discountPercentage}% OFF
    </span>
  );
}

