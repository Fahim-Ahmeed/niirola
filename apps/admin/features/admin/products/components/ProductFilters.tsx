'use client';

import { ChevronDown, Search, X } from 'lucide-react';

import type { AdminProductSortBy, ProductStatus, SortOrder } from '../types/product.types';

interface ProductFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;

  status: ProductStatus;
  onStatusChange: (status: ProductStatus) => void;

  sortBy: AdminProductSortBy;
  onSortByChange: (sortBy: AdminProductSortBy) => void;

  sortOrder: SortOrder;
  onSortOrderChange: (sortOrder: SortOrder) => void;
}

const STATUS_OPTIONS: Array<{
  value: ProductStatus;
  label: string;
}> = [
  {
    value: 'all',
    label: 'All products',
  },
  {
    value: 'active',
    label: 'Active',
  },
  {
    value: 'inactive',
    label: 'Inactive',
  },
  {
    value: 'draft',
    label: 'Draft',
  },
];

const SORT_OPTIONS: Array<{
  value: AdminProductSortBy;
  label: string;
}> = [
  {
    value: 'createdAt',
    label: 'Date',
  },
  {
    value: 'name',
    label: 'Name',
  },
  {
    value: 'price',
    label: 'Price',
  },
  {
    value: 'stock',
    label: 'Stock',
  },
];

const SORT_ORDER_OPTIONS: Array<{
  value: SortOrder;
  label: string;
}> = [
  {
    value: 'desc',
    label: 'Descending',
  },
  {
    value: 'asc',
    label: 'Ascending',
  },
];

export default function ProductFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
}: ProductFiltersProps) {
  const hasActiveFilters =
    search.trim() !== '' || status !== 'all' || sortBy !== 'createdAt' || sortOrder !== 'desc';

  const handleClearFilters = () => {
    onSearchChange('');
    onStatusChange('all');
    onSortByChange('createdAt');
    onSortOrderChange('desc');
  };

  return (
    <section
      aria-label="Product filters"
      className="rounded-2xl border border-[#E1E7E2] bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#263A31]">Product filters</p>

            <p className="text-xs text-[#8A9990]">Search, filter, and sort your products.</p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#6F8075] transition hover:text-[#1F5C45]"
            >
              <X size={14} aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {/* Search */}
          <div className="relative md:col-span-2 xl:col-span-1">
            <Search
              aria-hidden="true"
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9990]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search products or SKU..."
              aria-label="Search products or SKU"
              className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-[#F8FAF8] pl-9 pr-3 text-sm font-medium text-[#263A31] outline-none transition placeholder:text-[#9AA79F] focus:border-[#1F5C45] focus:bg-white focus:ring-2 focus:ring-[#1F5C45]/10"
            />
          </div>

          {/* Status */}
          <FilterSelect
            label="Status"
            value={status}
            onChange={(value) => onStatusChange(value as ProductStatus)}
            options={STATUS_OPTIONS}
            ariaLabel="Filter products by status"
          />

          {/* Sort By */}
          <FilterSelect
            label="Sort by"
            value={sortBy}
            onChange={(value) => onSortByChange(value as AdminProductSortBy)}
            options={SORT_OPTIONS}
            ariaLabel="Sort products by"
          />

          {/* Sort Order */}
          <FilterSelect
            label="Order"
            value={sortOrder}
            onChange={(value) => onSortOrderChange(value as SortOrder)}
            options={SORT_ORDER_OPTIONS}
            ariaLabel="Sort product order"
          />
        </div>
      </div>
    </section>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{
    value: string;
    label: string;
  }>;
  ariaLabel: string;
}

function FilterSelect({ label, value, onChange, options, ariaLabel }: FilterSelectProps) {
  return (
    <div className="relative">
      <label className="sr-only">{label}</label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel}
        className="h-10 w-full appearance-none rounded-xl border border-[#DDE5DF] bg-[#F8FAF8] pl-3 pr-9 text-sm font-medium text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:bg-white focus:ring-2 focus:ring-[#1F5C45]/10"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        aria-hidden="true"
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#6F8075]"
      />
    </div>
  );
}
