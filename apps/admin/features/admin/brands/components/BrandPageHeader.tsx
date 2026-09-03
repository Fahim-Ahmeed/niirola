'use client';

import Link from 'next/link';

import { Plus } from 'lucide-react';

export default function BrandPageHeader() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#164536]">Brands</h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your product brands, logos, and brand status.
        </p>
      </div>

      <Link
        href="/brands/create"
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45] focus:ring-offset-2"
      >
        <Plus className="h-4 w-4" />
        Create Brand
      </Link>
    </div>
  );
}
