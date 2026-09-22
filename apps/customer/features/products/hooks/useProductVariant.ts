"use client";

import { useMemo, useState } from "react";

import type { ProductVariant } from "@/features/products/types/product.types";

export function useProductVariant(variants: ProductVariant[]) {
  const activeVariants = useMemo(() => variants.filter((variant) => variant.isActive), [variants]);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

  const selectedVariant = useMemo(() => {
    if (activeVariants.length === 0) {
      return null;
    }

    const explicitlySelectedVariant = activeVariants.find(
      (variant) => variant._id === selectedVariantId
    );

    if (explicitlySelectedVariant) {
      return explicitlySelectedVariant;
    }

    return activeVariants.find((variant) => variant.stockQuantity > 0) ?? activeVariants[0];
  }, [activeVariants, selectedVariantId]);

  const selectVariant = (variantId: string) => {
    const variantExists = activeVariants.some((variant) => variant._id === variantId);

    if (!variantExists) {
      return;
    }

    setSelectedVariantId(variantId);
  };

  const isSelectedVariantAvailable = selectedVariant !== null && selectedVariant.stockQuantity > 0;

  return {
    variants: activeVariants,
    selectedVariant,
    selectedVariantId: selectedVariant?._id ?? null,
    selectVariant,
    hasAvailableVariants: activeVariants.some((variant) => variant.stockQuantity > 0),
    isSelectedVariantAvailable,
  };
}
