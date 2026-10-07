import type { InventoryListQuery, InventoryStockStatus } from '../types/inventory.types';

interface InventoryFiltersProps {
  search: string;
  stockStatus: InventoryStockStatus | undefined;
  isActive: 'true' | 'false' | undefined;
  sortBy: NonNullable<InventoryListQuery['sortBy']>;
  sortOrder: NonNullable<InventoryListQuery['sortOrder']>;

  onSearchChange: (value: string) => void;
  onStockStatusChange: (value: InventoryStockStatus | 'ALL') => void;
  onActiveChange: (value: 'ALL' | 'true' | 'false') => void;
  onSortChange: (value: NonNullable<InventoryListQuery['sortBy']>) => void;
  onSortOrderChange: (value: NonNullable<InventoryListQuery['sortOrder']>) => void;
  onReset: () => void;
}

export default function InventoryFilters({
  search,
  stockStatus,
  isActive,
  sortBy,
  sortOrder,
  onSearchChange,
  onStockStatusChange,
  onActiveChange,
  onSortChange,
  onSortOrderChange,
  onReset,
}: InventoryFiltersProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label
            htmlFor="inventory-search"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Search
          </label>

          <input
            id="inventory-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
          />
        </div>

        <div>
          <label
            htmlFor="inventory-stock-status"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Stock status
          </label>

          <select
            id="inventory-stock-status"
            value={stockStatus ?? 'ALL'}
            onChange={(event) =>
              onStockStatusChange(event.target.value as InventoryStockStatus | 'ALL')
            }
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
          >
            <option value="ALL">All stock</option>
            <option value="IN_STOCK">In stock</option>
            <option value="LOW_STOCK">Low stock</option>
            <option value="OUT_OF_STOCK">Out of stock</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="inventory-active-status"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Status
          </label>

          <select
            id="inventory-active-status"
            value={isActive ?? 'ALL'}
            onChange={(event) => onActiveChange(event.target.value as 'ALL' | 'true' | 'false')}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
          >
            <option value="ALL">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-4">
        <div>
          <label
            htmlFor="inventory-sort"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Sort by
          </label>

          <select
            id="inventory-sort"
            value={sortBy}
            onChange={(event) =>
              onSortChange(event.target.value as NonNullable<InventoryListQuery['sortBy']>)
            }
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
          >
            <option value="updatedAt">Last updated</option>
            <option value="createdAt">Created date</option>
            <option value="stockQuantity">Stock quantity</option>
            <option value="lowStockThreshold">Low-stock threshold</option>
            <option value="sku">SKU</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="inventory-sort-order"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Order
          </label>

          <select
            id="inventory-sort-order"
            value={sortOrder}
            onChange={(event) =>
              onSortOrderChange(event.target.value as NonNullable<InventoryListQuery['sortOrder']>)
            }
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
