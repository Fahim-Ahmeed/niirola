'use client';

import { useMemo, useState } from 'react';

import InventoryFilters from '../components/InventoryFilters';
import InventoryTable from '../components/InventoryTable';
import { useInventory } from '../hooks/useInventory';

import type { InventoryListQuery, InventoryStockStatus } from '../types/inventory.types';

const DEFAULT_LIMIT = 20;

export default function InventoryPageContent() {
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState('');

  const [stockStatus, setStockStatus] = useState<InventoryStockStatus | undefined>(undefined);

  const [isActive, setIsActive] = useState<'true' | 'false' | undefined>(undefined);

  const [sortBy, setSortBy] = useState<InventoryListQuery['sortBy']>('updatedAt');

  const [sortOrder, setSortOrder] = useState<InventoryListQuery['sortOrder']>('desc');

  const query = useMemo<InventoryListQuery>(
    () => ({
      page,
      limit: DEFAULT_LIMIT,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(stockStatus ? { stockStatus } : {}),
      ...(isActive ? { isActive } : {}),
      sortBy,
      sortOrder,
    }),
    [page, search, stockStatus, isActive, sortBy, sortOrder],
  );

  const { data, isLoading, isFetching, isError, error, refetch } = useInventory(query);

  const inventoryData = data?.data;

  const items = inventoryData?.items ?? [];
  const pagination = inventoryData?.pagination;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStockStatusChange = (value: InventoryStockStatus | 'ALL') => {
    setStockStatus(value === 'ALL' ? undefined : value);
    setPage(1);
  };

  const handleActiveChange = (value: 'ALL' | 'true' | 'false') => {
    setIsActive(value === 'ALL' ? undefined : value);
    setPage(1);
  };

  const handleSortChange = (value: NonNullable<InventoryListQuery['sortBy']>) => {
    setSortBy(value);
    setPage(1);
  };

  const handleSortOrderChange = (value: NonNullable<InventoryListQuery['sortOrder']>) => {
    setSortOrder(value);
    setPage(1);
  };

  const handlePreviousPage = () => {
    setPage((currentPage) => Math.max(1, currentPage - 1));
  };

  const handleNextPage = () => {
    if (!pagination) return;

    setPage((currentPage) => Math.min(pagination.totalPages, currentPage + 1));
  };

  const handleResetFilters = () => {
    setSearch('');
    setStockStatus(undefined);
    setIsActive(undefined);
    setSortBy('updatedAt');
    setSortOrder('desc');
    setPage(1);
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Inventory</h1>

        <p className="mt-1 text-sm text-gray-500">
          Monitor stock levels, manage inventory, and review stock activity.
        </p>
      </div>

      <InventoryFilters
        search={search}
        stockStatus={stockStatus}
        isActive={isActive}
        sortBy={sortBy ?? 'updatedAt'}
        sortOrder={sortOrder ?? 'desc'}
        onSearchChange={handleSearchChange}
        onStockStatusChange={handleStockStatusChange}
        onActiveChange={handleActiveChange}
        onSortChange={handleSortChange}
        onSortOrderChange={handleSortOrderChange}
        onReset={handleResetFilters}
      />

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
          {pagination
            ? `${pagination.total} inventory item${pagination.total === 1 ? '' : 's'}`
            : 'Inventory'}
        </div>

        {isFetching && !isLoading && <span className="text-xs text-gray-500">Updating...</span>}
      </div>

      {isLoading && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading inventory...
        </div>
      )}

      {!isLoading && isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm font-medium text-red-700">Failed to load inventory.</p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
          >
            Try again
          </button>

          {error && (
            <pre className="mt-4 overflow-auto rounded-lg bg-white p-3 text-xs text-red-700">
              {JSON.stringify(error, null, 2)}
            </pre>
          )}
        </div>
      )}

      {!isLoading && !isError && items.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="text-base font-semibold text-gray-900">No inventory found</h2>

          <p className="mt-1 text-sm text-gray-500">Try changing your search or filters.</p>
        </div>
      )}

      {!isLoading && !isError && items.length > 0 && pagination && (
        <InventoryTable
          items={items}
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPreviousPage={handlePreviousPage}
          onNextPage={handleNextPage}
        />
      )}
    </section>
  );
}
