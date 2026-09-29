'use client';

import { useEffect } from 'react';

import { Search } from 'lucide-react';
import { toast } from 'sonner';

import { useBrands } from '../hooks/useBrands';
import type { BrandStatus } from '../types/brand.types';

import BrandCard from './BrandCard';

interface BrandListProps {
  onTotalChange?: (total: number) => void;
}

export default function BrandList({ onTotalChange }: BrandListProps) {
  const {
    brands,
    pagination,
    search,
    status,
    limit,
    isLoading,
    isFetching,
    isError,
    error,
    isMutating,
    isActivating,
    isDeactivating,
    setSearch,
    setStatus,
    setLimit,
    setPage,
    activateBrand,
    deactivateBrand,
  } = useBrands();

  useEffect(() => {
    onTotalChange?.(pagination.total ?? 0);
  }, [pagination.total, onTotalChange]);

  useEffect(() => {
    if (!isError) return;

    toast.error(getBrandErrorMessage(error));
  }, [isError, error]);

  const handleActivate = async (brandId: string) => {
    try {
      await activateBrand(brandId);

      toast.success('Brand activated successfully.');
    } catch (error) {
      toast.error(getBrandErrorMessage(error));
    }
  };

  const handleDeactivate = async (brandId: string) => {
    try {
      await deactivateBrand(brandId);

      toast.success('Brand deactivated successfully.');
    } catch (error) {
      toast.error(getBrandErrorMessage(error));
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8">
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1F5C45] border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search brands..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            />
          </div>

          {/* Status + Limit */}
          <div className="flex gap-3">
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as BrandStatus)}
              className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            >
              <option value="all">All Brands</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              value={limit}
              onChange={(event) => setLimit(Number(event.target.value))}
              className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </div>

      {/* Fetching Indicator */}
      {isFetching && !isLoading && <div className="text-xs text-gray-400">Updating brands...</div>}

      {/* Empty State */}
      {brands.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <h3 className="text-base font-semibold text-[#164536]">No brands found</h3>

          <p className="mt-1 text-sm text-gray-500">
            {search || status !== 'all'
              ? 'Try changing your search or filter.'
              : 'Create your first brand to get started.'}
          </p>
        </div>
      ) : (
        <>
          {/* Brand Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {brands.map((brand) => (
              <BrandCard
                key={brand._id}
                brand={brand}
                isMutating={isMutating}
                isActivating={isActivating}
                isDeactivating={isDeactivating}
                onActivate={handleActivate}
                onDeactivate={handleDeactivate}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-gray-500">
                Showing page <span className="font-medium text-[#164536]">{pagination.page}</span>{' '}
                of <span className="font-medium text-[#164536]">{pagination.totalPages}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage(pagination.page - 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <span className="min-w-10 text-center text-sm font-medium text-[#164536]">
                  {pagination.page}
                </span>

                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage(pagination.page + 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function getBrandErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Something went wrong. Please try again.';
  }

  const apiError = error as {
    data?: {
      message?: string;
    };
    error?: string;
  };

  return apiError.data?.message || apiError.error || 'Something went wrong. Please try again.';
}
