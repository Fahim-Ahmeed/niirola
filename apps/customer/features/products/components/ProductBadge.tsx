
"use client";

import type { ProductVariant } from "@/features/products/types/product.types";
import { getProductPricing } from "@/utils/pricing";

export type ProductBadgeMode =
  | "default"
  | "best-seller"
  | "new"
  | "sale"
  | "low-stock";

interface ProductBadgeProps {
  mode?: ProductBadgeMode;
  variant?: ProductVariant;
  createdAt?: string;
  backgroundColor?: string | null;
  textColor?: string | null;
}

const DEFAULT_LOW_STOCK_THRESHOLD = 5;

function isNewProduct(createdAt?: string) {
  if (!createdAt) {
    return false;
  }

  const createdAtTime = new Date(createdAt).getTime();

  if (Number.isNaN(createdAtTime)) {
    return false;
  }

  const daysSinceCreated =
    (Date.now() - createdAtTime) /
    (1000 * 60 * 60 * 24);

  return (
    daysSinceCreated >= 0 &&
    daysSinceCreated <= 30
  );
}

function isLowStock(
  variant?: ProductVariant,
) {
  return Boolean(
    variant &&
      variant.stockQuantity > 0 &&
      variant.stockQuantity <=
        DEFAULT_LOW_STOCK_THRESHOLD,
  );
}

export default function ProductBadge({
  mode = "default",
  variant,
  createdAt,
  backgroundColor,
  textColor,
}: ProductBadgeProps) {
  const {
    hasDiscount,
    discountPercentage,
  } = getProductPricing(variant);

  let label: string | null = null;

  switch (mode) {
    case "best-seller":
      label = "BEST SELLER";
      break;

    case "new":
      if (isNewProduct(createdAt)) {
        label = "NEW";
      }
      break;

    case "sale":
      if (hasDiscount) {
        label = `${discountPercentage}% OFF`;
      }
      break;

    case "low-stock":
      if (isLowStock(variant)) {
        label = "LOW STOCK";
      }
      break;

    case "default":
    default:
      if (hasDiscount) {
        label = `${discountPercentage}% OFF`;
      } else if (isNewProduct(createdAt)) {
        label = "NEW";
      } else if (isLowStock(variant)) {
        label = "LOW STOCK";
      }
      break;
  }

  if (!label) {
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
      {label}
    </span>
  );
}
