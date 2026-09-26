"use client";

import type { CatalogFilterType } from "@/features/catalog/types/catalog.types";

interface CatalogTypeFilterProps {
  value: CatalogFilterType;
  onChange: (value: CatalogFilterType) => void;
}

const FILTER_OPTIONS: {
  value: CatalogFilterType;
  label: string;
}[] = [
  {
    value: "all",
    label: "All",
  },
  {
    value: "product",
    label: "Products",
  },
  {
    value: "bundle",
    label: "Bundles",
  },
];

export default function CatalogTypeFilter({ value, onChange }: CatalogTypeFilterProps) {
  return (
    <div
      className="
        mt-5
        flex
        flex-wrap
        items-center
        justify-center
        gap-2
      "
    >
      {FILTER_OPTIONS.map((option) => {
        const isActive = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={isActive}
            className={`
              rounded-full
              border
              px-4
              py-2
              text-xs
              font-medium
              transition-all
              duration-200
              ${
                isActive
                  ? "border-[var(--color-primary)] bg-[var(--color-button)] text-white shadow-sm"
                  : "border-[#DDE5DF] bg-white text-[#64766A] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              }
            `}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
