"use client";

import { useMemo } from "react";

import type { ProductVariant } from "@/features/products/types/product.types";

interface ProductVariantSelectorProps {
  variants: ProductVariant[];
  selectedVariantId: string | null;
  onSelect: (variantId: string) => void;
}

export default function ProductVariantSelector({
  variants,
  selectedVariantId,
  onSelect,
}: ProductVariantSelectorProps) {
  const attributeGroups = useMemo(() => getAttributeGroups(variants), [variants]);

  const selectedVariant = useMemo(
    () => variants.find((variant) => variant._id === selectedVariantId) ?? null,
    [variants, selectedVariantId]
  );

  if (variants.length <= 1 || attributeGroups.length === 0) {
    return null;
  }

  return (
    <div className="space-y-5">
      {attributeGroups.map(([attributeName, values]) => (
        <div key={attributeName}>
          <div className="mb-2 flex items-center gap-2">
            <span className="text-sm font-medium capitalize text-[var(--color-text)]">
              {attributeName}
            </span>

            {selectedVariant?.attributes?.[attributeName] && (
              <span className="text-sm text-[#6F8075]">
                {selectedVariant.attributes[attributeName]}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {values.map((value) => {
              const isSelected = selectedVariant?.attributes?.[attributeName] === value;

              const compatibleVariants = getCompatibleVariants({
                variants,
                selectedVariant,
                attributeName,
                value,
              });

              const hasMatchingVariant = compatibleVariants.length > 0;

              const hasAvailableVariant = compatibleVariants.some(
                (variant) => variant.stockQuantity > 0
              );

              const isDisabled = !hasMatchingVariant || !hasAvailableVariant;

              const variantForSelection = findVariantForSelection(compatibleVariants);

              return (
                <button
                  key={`${attributeName}-${value}`}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    if (variantForSelection && !isDisabled) {
                      onSelect(variantForSelection._id);
                    }
                  }}
                  aria-pressed={isSelected}
                  aria-label={`${attributeName}: ${value}${
                    !hasAvailableVariant ? " - Out of stock" : ""
                  }`}
                  className={`
                    rounded-lg
                    border
                    px-4
                    py-2
                    text-sm
                    font-medium
                    transition-all
                    duration-200
                    focus:outline-none
                    focus:ring-2
                    focus:ring-[var(--color-primary)]/30
                    focus:ring-offset-1
                    ${
                      isSelected
                        ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                        : "border-[#D8DED9] bg-white text-[#4A5B50] hover:border-[var(--color-primary)] hover:bg-[#F7F8F5]"
                    }
                    ${
                      isDisabled
                        ? "cursor-not-allowed border-[#E6EBE7] bg-[#F3F5F3] text-[#AEBBB1] opacity-60 hover:border-[#E6EBE7] hover:bg-[#F3F5F3]"
                        : ""
                    }
                  `}
                >
                  {value}

                  {!hasAvailableVariant && (
                    <span className="ml-1 text-[10px] font-normal">(Out of stock)</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

interface GetCompatibleVariantsParams {
  variants: ProductVariant[];
  selectedVariant: ProductVariant | null;
  attributeName: string;
  value: string;
}

function getCompatibleVariants({
  variants,
  selectedVariant,
  attributeName,
  value,
}: GetCompatibleVariantsParams): ProductVariant[] {
  return variants.filter((variant) => {
    // Candidate value must match this attribute.
    if (variant.attributes?.[attributeName] !== value) {
      return false;
    }

    // No existing selection means every variant with this value
    // is a valid candidate.
    if (!selectedVariant) {
      return true;
    }

    // Preserve every other currently selected attribute.
    return Object.entries(selectedVariant.attributes ?? {}).every(
      ([selectedAttributeName, selectedAttributeValue]) => {
        if (selectedAttributeName === attributeName) {
          return true;
        }

        return variant.attributes?.[selectedAttributeName] === selectedAttributeValue;
      }
    );
  });
}

function findVariantForSelection(variants: ProductVariant[]): ProductVariant | null {
  if (variants.length === 0) {
    return null;
  }

  // Prefer an available variant.
  return variants.find((variant) => variant.stockQuantity > 0) ?? variants[0];
}

function getAttributeGroups(variants: ProductVariant[]) {
  const groups = new Map<string, Set<string>>();

  variants.forEach((variant) => {
    Object.entries(variant.attributes ?? {}).forEach(([attributeName, value]) => {
      if (!groups.has(attributeName)) {
        groups.set(attributeName, new Set<string>());
      }

      groups.get(attributeName)!.add(value);
    });
  });

  return Array.from(groups.entries()).map(
    ([attributeName, values]) => [attributeName, Array.from(values)] as const
  );
}
