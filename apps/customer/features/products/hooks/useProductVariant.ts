"use client";

import { useMemo, useState } from "react";

import type { ProductVariant } from "@/features/products/types/product.types";

export function useProductVariant(variants: ProductVariant[]) {
  const activeVariants = useMemo(() => variants.filter((variant) => variant.isActive), [variants]);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    activeVariants[0]?._id ?? null
  );

  const selectedVariant = useMemo(
    () =>
      activeVariants.find((variant) => variant._id === selectedVariantId) ??
      activeVariants[0] ??
      null,
    [activeVariants, selectedVariantId]
  );

  const selectAttribute = (variantId: string) => {
    setSelectedVariantId(variantId);
  };

  return {
    variants: activeVariants,
    selectedVariant,
    selectedVariantId: selectedVariant?._id ?? null,
    selectAttribute,
  };
}
