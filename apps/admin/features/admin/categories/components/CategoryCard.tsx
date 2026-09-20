'use client';

import Image from 'next/image';
import Link from 'next/link';

import { Edit3, Image as ImageIcon, Package, Power } from 'lucide-react';

import type { AdminCategory } from '../types/category.types';

interface CategoryCardProps {
  category: AdminCategory;
  isMutating: boolean;
  isActivating: boolean;
  isDeactivating: boolean;
  onActivate: (categoryId: string) => Promise<unknown>;
  onDeactivate: (categoryId: string) => Promise<unknown>;
}

export default function CategoryCard({
  category,
  isMutating,
  isActivating,
  isDeactivating,
  onActivate,
  onDeactivate,
}: CategoryCardProps) {
  const isActive = category.isActive;

  /*
   * Backend calculates activeProducts using:
   * Product.status === 'active'
   */
  const hasActiveProducts = category.activeProducts > 0;

  const handleStatusChange = async () => {
    if (isActive) {
      await onDeactivate(category._id);
      return;
    }

    await onActivate(category._id);
  };

  const actionLoading = isActive ? isDeactivating : isActivating;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-[#C5A46D]/60 hover:shadow-sm">
      {/* Category Image */}
      <div className="relative flex h-40 items-center justify-center overflow-hidden bg-[#F7F9F7] p-6">
        {category.image?.url ? (
          <Image
            src={category.image.url}
            alt={category.image.alt || `${category.name} category`}
            fill
            sizes="(max-width: 640px) 100vw, 300px"
            className="object-contain p-6"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E8F1EC]">
            <ImageIcon className="h-8 w-8 text-[#1F5C45]" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="space-y-4 p-5">
        {/* Name + Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-[#164536]">{category.name}</h3>

            <p className="mt-1 truncate text-xs text-gray-400">/{category.slug}</p>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
              isActive ? 'bg-[#E8F1EC] text-[#1F5C45]' : 'bg-gray-100 text-gray-500'
            }`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </span>
        </div>

        {/* Product Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-[#F7F9F7] p-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#1F5C45]" />

              <span className="text-xs text-gray-500">Total Products</span>
            </div>

            <p className="mt-1 text-lg font-semibold text-[#164536]">{category.totalProducts}</p>
          </div>

          <div className="rounded-lg bg-[#F7F9F7] p-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#C5A46D]" />

              <span className="text-xs text-gray-500">Active Products</span>
            </div>

            <p className="mt-1 text-lg font-semibold text-[#164536]">{category.activeProducts}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 border-t border-gray-100 pt-4">
          <Link
            href={`/categories/${category._id}/edit`}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-[#1F5C45] hover:text-[#1F5C45]"
          >
            <Edit3 className="h-4 w-4" />
            Edit
          </Link>

          <button
            type="button"
            disabled={isMutating || actionLoading || (isActive && hasActiveProducts)}
            onClick={handleStatusChange}
            title={
              isActive && hasActiveProducts
                ? 'Deactivate all active products before deactivating this category.'
                : undefined
            }
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              isActive
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                : 'bg-[#1F5C45] text-white hover:bg-[#164536]'
            }`}
          >
            <Power className="h-4 w-4" />

            {actionLoading ? 'Updating...' : isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>

        {/* Restriction Hint */}
        {isActive && hasActiveProducts && (
          <p className="text-xs leading-5 text-gray-400">
            This category has {category.activeProducts} active{' '}
            {category.activeProducts === 1 ? 'product' : 'products'}. Deactivate those products
            before deactivating the category.
          </p>
        )}
      </div>
    </div>
  );
}
