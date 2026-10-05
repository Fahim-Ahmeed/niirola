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

    isReorderMode,
    reorderItems,
    isReordering,
    isFetchingReorderCategories,

    handleSearch,
    handleStatusChange,
    handlePageChange,
    handleLimitChange,

    handleActivate,
    handleDeactivate,

    handleOpenReorder,
    handleCloseReorder,
    handleReorderItemsChange,
    handleReorder,
  } = useCategories();

  /*
   * ============================================================
   * REORDER AVAILABILITY
   * ============================================================
   *
   * Reordering is only available when:
   *
   * - Active categories are selected
   * - No search filter is active
   *
   * The reorder hook separately fetches the complete active list.
   * ============================================================
   */

  const canReorder = status === 'active' && search.trim().length === 0;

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
   * OPEN REORDER
   * ============================================================
   */

  const handleStartReorder = useCallback(async () => {
    if (!canReorder || isMutating) {
      return;
    }

    try {
      await handleOpenReorder();
    } catch {
      toast.error('Unable to load all active categories for reordering.');
    }
  }, [canReorder, isMutating, handleOpenReorder]);

  /*
   * ============================================================
   * CANCEL REORDER
   * ============================================================
   */

  const handleCancelReorder = useCallback(() => {
    if (isReordering) {
      return;
    }

    handleCloseReorder();
  }, [isReordering, handleCloseReorder]);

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

      {/* ======================================================
          FILTERS
          ====================================================== */}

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
              disabled={isReorderMode}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search by category name or slug..."
              className="w-full rounded-xl border border-[#DCE4DE] bg-white px-3.5 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ADA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60"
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
              disabled={isReorderMode}
              onChange={(event) => handleStatusChange(event.target.value as CategoryStatus)}
              className="w-full rounded-xl border border-[#DCE4DE] bg-white px-3.5 py-2.5 text-sm text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60"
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
              disabled={isReorderMode}
              onChange={(event) => handleLimitChange(Number(event.target.value))}
              className="w-full rounded-xl border border-[#DCE4DE] bg-white px-3.5 py-2.5 text-sm text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        {/* ====================================================
            REORDER ACTION
            ==================================================== */}

        {!isReorderMode && (
          <div className="mt-4 flex flex-col gap-3 border-t border-[#EEF2EF] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-[#263A31]">Category display order</p>

              <p className="mt-1 text-xs text-[#6F8075]">
                Select Active status and clear search to reorder categories.
              </p>
            </div>

            <button
              type="button"
              disabled={!canReorder || isMutating || isFetchingReorderCategories}
              onClick={handleStartReorder}
              className="inline-flex items-center justify-center rounded-xl border border-[#1F5C45] px-4 py-2.5 text-sm font-medium text-[#1F5C45] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-transparent"
            >
              {isFetchingReorderCategories ? 'Loading...' : 'Reorder Categories'}
            </button>
          </div>
        )}

        {isReorderMode && (
          <div className="mt-4 rounded-xl border border-[#C5A46D]/30 bg-[#FDFBF6] px-4 py-3">
            <p className="text-sm font-medium text-[#5E5136]">Reorder mode is active</p>

            <p className="mt-1 text-xs leading-5 text-[#7C7054]">
              Drag the categories into your preferred order, then click Save Order. Changes are not
              saved until you confirm.
            </p>
          </div>
        )}

        {isFetching && !isLoading && !isReorderMode && (
          <p className="mt-3 text-xs text-[#6F8075]">Updating categories...</p>
        )}
      </section>

      {/* ======================================================
          CATEGORY GRID / REORDER UI
          ====================================================== */}

      <CategoryList
        categories={categories}
        isLoading={isLoading}
        isMutating={isMutating || isReorderMode}
        isActivating={isActivating}
        isDeactivating={isDeactivating}
        onActivate={handleCategoryActivate}
        onDeactivate={handleCategoryDeactivate}

        isReorderMode={isReorderMode}
        reorderItems={reorderItems}
        isReordering={isReordering}
        isFetchingReorderCategories={isFetchingReorderCategories}
        onOpenReorder={handleStartReorder}
        onCloseReorder={handleCancelReorder}
        onReorderItemsChange={handleReorderItemsChange}
        onReorder={handleReorder}
      />

      {/* ======================================================
          PAGINATION
          ====================================================== */}

      {!isReorderMode && pagination.totalPages > 1 && (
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
