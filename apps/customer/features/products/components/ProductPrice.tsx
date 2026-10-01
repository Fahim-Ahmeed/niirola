"use client";

import type { ProductVariant } from "@/features/products/types/product.types";
import { getProductPricing } from "@/utils/pricing";

interface ProductPriceProps {
  variant?: ProductVariant;
  priceColor?: string | null;
  discountPriceColor?: string | null;
}

export default function ProductPrice({
  variant,
  priceColor,
  discountPriceColor,
}: ProductPriceProps) {
  const { regularPrice, salePrice, hasDiscount } = getProductPricing(variant);

  return (
    <div className="flex items-center justify-center gap-2">
      <span
        className="text-base font-semibold text-[var(--color-primary)]"
        style={{
          color: priceColor ?? undefined,
        }}
      >
        ৳{salePrice.toLocaleString("en-BD")}
      </span>

      {hasDiscount && (
        <span
          className="text-xs text-[#6F8075] line-through"
          style={{
            color: discountPriceColor ?? undefined,
          }}
        >
          ৳{regularPrice.toLocaleString("en-BD")}
        </span>
      )}
    </div>
  );
}
