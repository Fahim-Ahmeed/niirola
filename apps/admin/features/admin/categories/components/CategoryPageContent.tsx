'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import CategoryPageHeader from './CategoryPageHeader';
import CategoryList from './CategoryList';

import { useCategories } from '../hooks/useCategories';

import type { CategoryStatus } from '../types/category.types';

export default function CategoryPageContent() {
  const router = useRouter();

  const {
    categories,
    pagination,
    page,
    limit,
    search,
    status,
    isLoading,
    isFetching,
    isMutating,
    isActivating,
    isDeactivating,
    handleSearch,
    handleStatusChange,
    handlePageChange,
    handleLimitChange,
    handleActivate,
    handleDeactivate,
  } = useCategories();

  /*
   * ============================================================
   * DEACTIVATE
   * ============================================================
   */

  const handleCategoryDeactivate = useCallback(
    async (categoryId: string) => {
      const category = categories.find((item) => item._id === categoryId);

      if (!category) {
        return;
      }

      const confirmed = window.confirm(`Are you sure you want to deactivate "${category.name}"?`);

      if (!confirmed) {
        return;
      }

      try {
        await handleDeactivate(categoryId);

        toast.success('Category deactivated successfully.');
      } catch {
        // Error toast is handled globally by apiToastMiddleware.
      }
    },
    [categories, handleDeactivate],
  );

  /*
   * ============================================================
   * ACTIVATE
   * ============================================================
   */

  const handleCategoryActivate = useCallback(
    async (categoryId: string) => {
      const category = categories.find((item) => item._id === categoryId);

      if (!category) {
        return;
      }

      const confirmed = window.confirm(`Are you sure you want to activate "${category.name}"?`);

      if (!confirmed) {
        return;
      }

      try {
        await handleActivate(categoryId);

        toast.success('Category activated successfully.');
      } catch {
        // Error toast is handled globally by apiToastMiddleware.
      }
    },
    [categories, handleActivate],
  );

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <div className="space-y-6">
      <CategoryPageHeader
        totalCategories={pagination.total}
        onAddCategory={() => router.push('/categories/create')}
      />

      {/* Filters */}
      <section className="rounded-2xl border border-[#E1E7E2] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          {/* Search */}
          <div className="flex-1">
            <label
              htmlFor="category-search"
              className="mb-1.5 block text-sm font-medium text-[#263A31]"
            >
              Search
            </label>

            <input
              id="category-search"
              type="search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search by category name or slug..."
              className="w-full rounded-xl border border-[#DCE4DE] bg-white px-3.5 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ADA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
            />
          </div>

          {/* Status */}
          <div className="w-full lg:w-48">
            <label
              htmlFor="category-status"
              className="mb-1.5 block text-sm font-medium text-[#263A31]"
            >
              Status
            </label>

            <select
              id="category-status"
              value={status}
              onChange={(event) => handleStatusChange(event.target.value as CategoryStatus)}
              className="w-full rounded-xl border border-[#DCE4DE] bg-white px-3.5 py-2.5 text-sm text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
            >
              <option value="all">All Categories</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Limit */}
          <div className="w-full lg:w-36">
            <label
              htmlFor="category-limit"
              className="mb-1.5 block text-sm font-medium text-[#263A31]"
            >
              Per Page
            </label>

            <select
              id="category-limit"
              value={limit}
              onChange={(event) => handleLimitChange(Number(event.target.value))}
              className="w-full rounded-xl border border-[#DCE4DE] bg-white px-3.5 py-2.5 text-sm text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        {isFetching && !isLoading && (
          <p className="mt-3 text-xs text-[#6F8075]">Updating categories...</p>
        )}
      </section>

      {/* Category Grid */}
      <CategoryList
        categories={categories}
        isLoading={isLoading}
        isMutating={isMutating}
        isActivating={isActivating}
        isDeactivating={isDeactivating}
        onActivate={handleCategoryActivate}
        onDeactivate={handleCategoryDeactivate}
      />

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#E1E7E2] bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#6F8075]">
            Page <span className="font-semibold text-[#263A31]">{pagination.page}</span> of{' '}
            <span className="font-semibold text-[#263A31]">{pagination.totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1 || isFetching || isMutating}
              className="rounded-xl border border-[#DCE4DE] px-4 py-2 text-sm font-medium text-[#4F6258] transition hover:bg-[#F8FAF8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= pagination.totalPages || isFetching || isMutating}
              className="rounded-xl bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
