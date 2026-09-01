'use client';

import { RotateCcw } from 'lucide-react';

import type { MediaFolder } from '../types/media.types';

interface MediaToolbarProps {
  folder?: MediaFolder;
  onFolderChange: (folder?: MediaFolder) => void;
  onReset: () => void;
}

const folderOptions: {
  value: MediaFolder;
  label: string;
}[] = [
  {
    value: 'niirola/products',
    label: 'Products',
  },
  {
    value: 'niirola/product-variants',
    label: 'Product variants',
  },
  {
    value: 'niirola/categories',
    label: 'Categories',
  },
  {
    value: 'niirola/brands',
    label: 'Brands',
  },
  {
    value: 'niirola/banners',
    label: 'Banners',
  },
  {
    value: 'niirola/reviews',
    label: 'Reviews',
  },
  {
    value: 'niirola/users',
    label: 'Users',
  },
  {
    value: 'niirola/content',
    label: 'Content',
  },
];

export default function MediaToolbar({ folder, onFolderChange, onReset }: MediaToolbarProps) {
  const hasFilter = Boolean(folder);

  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#263A31]">Media library</p>

          <p className="mt-0.5 text-xs text-[#8A9990]">
            Browse your uploaded business assets by folder.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            value={folder ?? ''}
            onChange={(event) => {
              const value = event.target.value;

              onFolderChange(value ? (value as MediaFolder) : undefined);
            }}
            className="h-10 min-w-48 rounded-xl border border-[#E1E7E2] bg-white px-3 text-sm text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          >
            <option value="">All folders</option>

            {folderOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {hasFilter && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#DDE4DF] px-3 text-sm font-medium text-[#52645A] transition hover:bg-[#F7F9F7] hover:text-[#164536]"
            >
              <RotateCcw size={15} />
              Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
