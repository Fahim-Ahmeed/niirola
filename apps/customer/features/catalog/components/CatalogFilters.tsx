"use client";

import { useState } from "react";
import type { ProductFilters } from "@/store/api/productsApi";

interface CatalogFilterOption {
  _id: string;
  name: string;
  slug: string;
}

interface CatalogFiltersProps {
  filters: ProductFilters;
  categories: CatalogFilterOption[];
  brands: CatalogFilterOption[];
  priceRangeMax: number;
  onFilterChange: (key: keyof ProductFilters, value: string | number | boolean | undefined) => void;
  onClear: () => void;
}

export default function CatalogFilters({
  filters,
  categories,
  brands,
  priceRangeMax,
  onFilterChange,
  onClear,
}: CatalogFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const hasFilters =
    filters.category !== undefined ||
    filters.brand !== undefined ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.minRating !== undefined ||
    filters.inStock !== undefined ||
    filters.discount !== undefined ||
    filters.condition !== undefined;

  const minPrice = filters.minPrice ?? 0;
  const maxPrice = filters.maxPrice ?? priceRangeMax;

  const minPercentage = (minPrice / priceRangeMax) * 100;
  const maxPercentage = (maxPrice / priceRangeMax) * 100;

  const handleClear = () => {
    onClear();
  };

  const filterContent = (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-[var(--color-text)]">Filters</h2>

        {hasFilters && (
          <button
            type="button"
            onClick={handleClear}
            className="
              text-xs
              font-medium
              text-[var(--color-primary)]
              transition
              hover:opacity-80
            "
          >
            Clear all
          </button>
        )}
      </div>

      <div className="mt-6 space-y-6">
        {/* Category */}
        <div>
          <label
            htmlFor="catalog-category"
            className="text-sm font-medium text-[var(--color-text)]"
          >
            Category
          </label>

          <select
            id="catalog-category"
            value={filters.category ?? ""}
            onChange={(event) => onFilterChange("category", event.target.value || undefined)}
            className="
              mt-2
              w-full
              rounded-lg
              border
              border-[#DCE4DF]
              bg-white
              px-3
              py-2
              text-sm
              text-[var(--color-text)]
              outline-none
              focus:border-[var(--color-primary)]
              focus:ring-2
              focus:ring-[var(--color-primary)]
              focus:ring-opacity-20
            "
          >
            <option value="">All categories</option>

            {categories.map((category) => (
              <option key={category._id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Brand */}
        <div>
          <label htmlFor="catalog-brand" className="text-sm font-medium text-[var(--color-text)]">
            Brand
          </label>

          <select
            id="catalog-brand"
            value={filters.brand ?? ""}
            onChange={(event) => onFilterChange("brand", event.target.value || undefined)}
            className="
              mt-2
              w-full
              rounded-lg
              border
              border-[#DCE4DF]
              bg-white
              px-3
              py-2
              text-sm
              text-[var(--color-text)]
              outline-none
              focus:border-[var(--color-primary)]
              focus:ring-2
              focus:ring-[var(--color-primary)]
              focus:ring-opacity-20
            "
          >
            <option value="">All brands</option>

            {brands.map((brand) => (
              <option key={brand._id} value={brand.slug}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[var(--color-text)]">Price range</p>

            <span className="text-xs text-[#6F7D75]">
              ৳{minPrice.toLocaleString()} — ৳{maxPrice.toLocaleString()}
            </span>
          </div>

          <div className="mt-5 px-1">
            <div className="relative h-5">
              <div
                className="
                  absolute
                  left-0
                  right-0
                  top-1/2
                  h-1
                  -translate-y-1/2
                  rounded-full
                  bg-[#E5EAE7]
                "
              />

              <div
                className="
                  absolute
                  top-1/2
                  h-1
                  -translate-y-1/2
                  rounded-full
                  bg-[var(--color-primary)]
                "
                style={{
                  left: `${minPercentage}%`,
                  right: `${100 - maxPercentage}%`,
                }}
              />

              {/* Minimum Price */}
              <input
                type="range"
                min={0}
                max={priceRangeMax}
                step={50}
                value={minPrice}
                onChange={(event) => {
                  const value = Number(event.target.value);

                  if (value <= maxPrice) {
                    onFilterChange("minPrice", value || undefined);
                  }
                }}
                aria-label="Minimum price"
                className="
                  pointer-events-none
                  absolute
                  inset-0
                  h-5
                  w-full
                  appearance-none
                  bg-transparent
                  [&::-webkit-slider-thumb]:pointer-events-auto
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:w-4
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:rounded-full
                  [&::-webkit-slider-thumb]:border-2
                  [&::-webkit-slider-thumb]:border-[var(--color-primary)]
                  [&::-webkit-slider-thumb]:bg-white
                  [&::-webkit-slider-thumb]:shadow-sm
                  [&::-webkit-slider-thumb]:[cursor:pointer]
                  [&::-moz-range-thumb]:pointer-events-auto
                  [&::-moz-range-thumb]:h-4
                  [&::-moz-range-thumb]:w-4
                  [&::-moz-range-thumb]:rounded-full
                  [&::-moz-range-thumb]:border-2
                  [&::-moz-range-thumb]:border-[var(--color-primary)]
                  [&::-moz-range-thumb]:bg-white
                "
              />

              {/* Maximum Price */}
              <input
                type="range"
                min={0}
                max={priceRangeMax}
                step={50}
                value={maxPrice}
                onChange={(event) => {
                  const value = Number(event.target.value);

                  if (value >= minPrice) {
                    onFilterChange("maxPrice", value === priceRangeMax ? undefined : value);
                  }
                }}
                aria-label="Maximum price"
                className="
                  pointer-events-none
                  absolute
                  inset-0
                  h-5
                  w-full
                  appearance-none
                  bg-transparent
                  [&::-webkit-slider-thumb]:pointer-events-auto
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:w-4
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:rounded-full
                  [&::-webkit-slider-thumb]:border-2
                  [&::-webkit-slider-thumb]:border-[var(--color-primary)]
                  [&::-webkit-slider-thumb]:bg-white
                  [&::-webkit-slider-thumb]:shadow-sm
                  [&::-webkit-slider-thumb]:[cursor:pointer]
                  [&::-moz-range-thumb]:pointer-events-auto
                  [&::-moz-range-thumb]:h-4
                  [&::-moz-range-thumb]:w-4
                  [&::-moz-range-thumb]:rounded-full
                  [&::-moz-range-thumb]:border-2
                  [&::-moz-range-thumb]:border-[var(--color-primary)]
                  [&::-moz-range-thumb]:bg-white
                "
              />
            </div>

            <div className="mt-2 flex justify-between text-xs text-[#9AA7A0]">
              <span>৳0</span>
              <span>৳{priceRangeMax.toLocaleString()}+</span>
            </div>
          </div>
        </div>

        {/* Minimum Rating */}
        <div>
          <label htmlFor="catalog-rating" className="text-sm font-medium text-[var(--color-text)]">
            Minimum rating
          </label>

          <select
            id="catalog-rating"
            value={filters.minRating ?? ""}
            onChange={(event) =>
              onFilterChange(
                "minRating",
                event.target.value ? Number(event.target.value) : undefined
              )
            }
            className="
              mt-2
              w-full
              rounded-lg
              border
              border-[#DCE4DF]
              bg-white
              px-3
              py-2
              text-sm
              outline-none
              focus:border-[var(--color-primary)]
            "
          >
            <option value="">Any rating</option>
            <option value="4">4★ & above</option>
            <option value="3">3★ & above</option>
            <option value="2">2★ & above</option>
            <option value="1">1★ & above</option>
          </select>
        </div>

        {/* Availability */}
        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm text-[var(--color-text)]">
            <input
              type="checkbox"
              checked={filters.inStock === true}
              onChange={(event) =>
                onFilterChange("inStock", event.target.checked ? true : undefined)
              }
              className="h-4 w-4"
            />
            In stock only
          </label>

          <label className="flex items-center gap-3 text-sm text-[var(--color-text)]">
            <input
              type="checkbox"
              checked={filters.discount === true}
              onChange={(event) =>
                onFilterChange("discount", event.target.checked ? true : undefined)
              }
              className="h-4 w-4"
            />
            On sale
          </label>
        </div>

        {/* Condition */}
        <div>
          <label
            htmlFor="catalog-condition"
            className="text-sm font-medium text-[var(--color-text)]"
          >
            Condition
          </label>

          <select
            id="catalog-condition"
            value={filters.condition ?? ""}
            onChange={(event) =>
              onFilterChange(
                "condition",
                event.target.value ? (event.target.value as "new" | "box_packed") : undefined
              )
            }
            className="
              mt-2
              w-full
              rounded-lg
              border
              border-[#DCE4DF]
              bg-white
              px-3
              py-2
              text-sm
              outline-none
              focus:border-[var(--color-primary)]
            "
          >
            <option value="">All conditions</option>
            <option value="new">New</option>
            <option value="box_packed">Box Packed</option>
          </select>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Filter Button */}
      <div className="mb-6 lg:hidden">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="
            flex
            w-full
            items-center
            justify-between
            rounded-lg
            border
            border-[#DCE4DF]
            bg-white
            px-4
            py-3
            text-sm
            font-medium
            text-[var(--color-text)]
            transition
            hover:bg-[#F8FAF9]
          "
        >
          <span>Filters</span>

          {hasFilters && (
            <span className="rounded-full bg-[var(--color-primary)] px-2 py-0.5 text-xs text-white">
              Active
            </span>
          )}
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden w-full rounded-xl border border-[#E5EAE7] bg-white p-5 lg:block">
        {filterContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/40"
          />

          {/* Drawer */}
          <aside
            className="
              absolute
              right-0
              top-0
              h-full
              w-[min(90%,380px)]
              overflow-y-auto
              bg-white
              p-5
              shadow-xl
            "
            aria-label="Product filters"
          >
            <div className="mb-6 flex items-center justify-between border-b border-[#E5EAE7] pb-4">
              <h2 className="text-lg font-semibold text-[var(--color-text)]">Filters</h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close filters"
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-full
                  text-xl
                  text-[#6F7D75]
                  transition
                  hover:bg-[#F4F7F5]
                  hover:text-[var(--color-text)]
                "
              >
                ×
              </button>
            </div>

            {filterContent}

            <div className="sticky bottom-0 mt-8 border-t border-[#E5EAE7] bg-white pt-4">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="
                  w-full
                  rounded-lg
                  bg-[var(--color-primary)]
                  px-4
                  py-3
                  text-sm
                  font-medium
                  text-white
                  transition
                  hover:opacity-90
                "
              >
                View Results
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
