'use client';

import BundleListTable from './bundle-list-table';
import BundleListToolbar from './bundle-list-toolbar';
import BundlePagination from './bundle-pagination';
import { useBundleList } from '../hooks/use-bundle-list';

export default function BundleListPageContent() {
  const {
    bundles,
    pagination,
    page,
    limit,
    search,
    status,
    isLoading,
    isFetching,
    isError,
    handleSearchChange,
    handleStatusChange,
    handlePageChange,
    resetFilters,
  } = useBundleList();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#164536]">Bundles</h1>

        <p className="mt-1 text-sm text-[#64756D]">Manage product bundles and their pricing.</p>
      </div>

      <BundleListToolbar
        search={search}
        status={status}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onReset={resetFilters}
      />

      {isLoading ? (
        <div className="rounded-xl border border-[#DCE5DF] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#43564B]">Loading bundles...</p>
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-red-600">Failed to load bundles.</p>
        </div>
      ) : (
        <>
          {isFetching && (
            <div className="text-right text-xs font-medium text-[#64756D]">Updating...</div>
          )}

          <BundleListTable bundles={bundles} />

          {pagination && (
            <BundlePagination
              page={page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={limit}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
}
