"use client";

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
  if (variants.length <= 1) {
    return null;
  }

  return (
    <div className="space-y-5">
      {getAttributeGroups(variants).map(([attributeName, values]) => (
        <div key={attributeName}>
          {/* Attribute Name */}
          <div className="mb-2 flex items-center gap-2">
            <span className="text-sm font-medium capitalize text-[#1F2923]">{attributeName}</span>
          </div>

          {/* Attribute Values */}
          <div className="flex flex-wrap gap-2">
            {values.map((value) => {
              const variant = variants.find((item) => item.attributes?.[attributeName] === value);

              if (!variant) return null;

              const isSelected = variant._id === selectedVariantId;
              const isOutOfStock = variant.stockQuantity <= 0;

              return (
                <button
                  key={`${attributeName}-${value}`}
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => onSelect(variant._id)}
                  className={`
                    rounded-lg
                    border
                    px-4
                    py-2
                    text-sm
                    font-medium
                    transition-all
                    duration-200
                    ${
                      isSelected
                        ? "border-[#2F6B4F] bg-[#2F6B4F] text-white"
                        : "border-[#D8DED9] bg-white text-[#4A5B50] hover:border-[#2F6B4F] hover:bg-[#F7F8F5]"
                    }
                    ${
                      isOutOfStock
                        ? "cursor-not-allowed border-[#E6EBE7] bg-[#F3F5F3] text-[#AEBBB1] opacity-60"
                        : ""
                    }
                  `}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* =====================================================
   ATTRIBUTE GROUPING
===================================================== */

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
