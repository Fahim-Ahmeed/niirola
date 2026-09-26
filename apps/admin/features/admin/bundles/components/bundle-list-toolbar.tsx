'use client';

import Link from 'next/link';

import type { BundleStatus } from '../types/bundle.types';

interface BundleListToolbarProps {
  search: string;
  status: BundleStatus | undefined;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: BundleStatus | 'all') => void;
  onReset: () => void;
}

export default function BundleListToolbar({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onReset,
}: BundleListToolbarProps) {
  const hasFilters = Boolean(search.trim() || status);

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[#DCE5DF] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search bundles..."
          className="h-10 w-full rounded-lg border border-[#C9D6CF] bg-white px-3 text-sm text-[#164536] placeholder:text-[#8A9891] outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] sm:max-w-sm"
        />

        <select
          value={status ?? 'all'}
          onChange={(event) => onStatusChange(event.target.value as BundleStatus | 'all')}
          className="h-10 rounded-lg border border-[#C9D6CF] bg-white px-3 text-sm font-medium text-[#43564B] outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="draft">Draft</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="h-10 rounded-lg border border-[#C9D6CF] bg-white px-4 text-sm font-medium text-[#43564B] transition hover:bg-[#F8FAF9] hover:text-[#164536]"
          >
            Reset
          </button>
        )}
      </div>

      <Link
        href="/bundles/create"
        className="inline-flex h-10 items-center justify-center rounded-lg bg-[#1F5C45] px-5 text-sm font-medium text-white transition hover:bg-[#164536]"
      >
        Create Bundle
      </Link>
    </div>
  );
}
