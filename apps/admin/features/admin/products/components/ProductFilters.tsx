'use client';

import { ChevronDown } from 'lucide-react';

import type { ProductStatus } from '../types/product.types';

interface ProductFiltersProps {
  status: ProductStatus;
  onStatusChange: (status: ProductStatus) => void;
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

export default function ProductFilters({ status, onStatusChange }: ProductFiltersProps) {
  return (
    <section
      aria-label="Product filters"
      className="rounded-2xl border border-[#E1E7E2] bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#263A31]">Product status</p>

          <p className="mt-0.5 text-xs text-[#8A9990]">Filter products by their current status.</p>
        </div>

        <div className="relative w-full sm:w-52">
          <select
            value={status}
            onChange={(event) => onStatusChange(event.target.value as ProductStatus)}
            aria-label="Filter products by status"
            className="h-10 w-full appearance-none rounded-xl border border-[#DDE5DF] bg-[#F8FAF8] pl-3 pr-9 text-sm font-medium text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:bg-white focus:ring-2 focus:ring-[#1F5C45]/10"
          >
            {STATUS_OPTIONS.map((option) => (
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
      </div>
    </section>
  );
}
