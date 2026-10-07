'use client';

import { useState } from 'react';

import { useInventoryHistory } from '../hooks/useInventory';

import type { InventoryTransactionType } from '../types/inventory.types';

interface InventoryHistoryModalProps {
  isOpen: boolean;
  variantId: string | null;
  productName?: string;
  sku?: string;
  onClose: () => void;
}

const TRANSACTION_LABELS: Record<InventoryTransactionType, string> = {
  RESTOCK: 'Restock',
  ORDER_DEDUCTION: 'Order deduction',
  ORDER_CANCELLATION: 'Order cancellation',
  ADJUSTMENT: 'Adjustment',
};

const TRANSACTION_CLASSES: Record<InventoryTransactionType, string> = {
  RESTOCK: 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20',
  ORDER_DEDUCTION: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20',
  ORDER_CANCELLATION: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
  ADJUSTMENT: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
};

const PAGE_LIMIT = 10;

export default function InventoryHistoryModal({
  isOpen,
  variantId,
  productName,
  sku,
  onClose,
}: InventoryHistoryModalProps) {
  const [page, setPage] = useState(1);
  const [type, setType] = useState<InventoryTransactionType | undefined>(undefined);

  const { data, isLoading, isFetching, isError, error, refetch } = useInventoryHistory(
    variantId ?? '',
    {
      page,
      limit: PAGE_LIMIT,
      ...(type ? { type } : {}),
      sortOrder: 'desc',
    },
  );

  if (!isOpen || !variantId) {
    return null;
  }

  const historyData = data?.data;
  const items = historyData?.transactions ?? [];
  const pagination = historyData?.pagination;

  const handleTypeChange = (value: InventoryTransactionType | 'ALL') => {
    setType(value === 'ALL' ? undefined : value);
    setPage(1);
  };

  const handlePreviousPage = () => {
    setPage((currentPage) => Math.max(1, currentPage - 1));
  };

  const handleNextPage = () => {
    if (!pagination) return;

    setPage((currentPage) => Math.min(pagination.totalPages, currentPage + 1));
  };

  const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return new Intl.DateTimeFormat('en-BD', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inventory-history-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-4">
          <div>
            <h2 id="inventory-history-modal-title" className="text-lg font-semibold text-gray-900">
              Inventory history
            </h2>

            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
              {productName && <span>{productName}</span>}

              {sku && <span>SKU: {sku}</span>}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close history"
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Filter */}
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-3">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <label
                htmlFor="inventory-history-type"
                className="mb-1.5 block text-xs font-medium text-gray-600"
              >
                Transaction type
              </label>

              <select
                id="inventory-history-type"
                value={type ?? 'ALL'}
                onChange={(event) =>
                  handleTypeChange(event.target.value as InventoryTransactionType | 'ALL')
                }
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
              >
                <option value="ALL">All transactions</option>
                <option value="RESTOCK">Restock</option>
                <option value="ORDER_DEDUCTION">Order deduction</option>
                <option value="ORDER_CANCELLATION">Order cancellation</option>
                <option value="ADJUSTMENT">Adjustment</option>
              </select>
            </div>

            {isFetching && !isLoading && <span className="text-xs text-gray-500">Updating...</span>}
          </div>
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-auto">
          {isLoading && (
            <div className="p-10 text-center text-sm text-gray-500">
              Loading inventory history...
            </div>
          )}

          {!isLoading && isError && (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-red-700">Failed to load inventory history.</p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
              >
                Try again
              </button>
            </div>
          )}

          {!isLoading && !isError && items.length === 0 && (
            <div className="p-10 text-center text-sm text-gray-500">
              No inventory history found.
            </div>
          )}

          {!isLoading && !isError && items.length > 0 && (
            <div className="min-w-[900px]">
              <table className="min-w-full text-left text-sm">
                <thead className="sticky top-0 border-b border-gray-200 bg-white">
                  <tr>
                    <th className="px-6 py-3 font-semibold text-gray-700">Type</th>

                    <th className="px-4 py-3 font-semibold text-gray-700">Stock change</th>

                    <th className="px-4 py-3 font-semibold text-gray-700">Reason</th>

                    <th className="px-4 py-3 font-semibold text-gray-700">Note</th>

                    <th className="px-4 py-3 font-semibold text-gray-700">Performed by</th>

                    <th className="px-4 py-3 font-semibold text-gray-700">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {items.map((transaction) => {
                    const performer =
                      typeof transaction.performedBy === 'object' ? transaction.performedBy : null;

                    const order = typeof transaction.order === 'object' ? transaction.order : null;

                    return (
                      <tr key={transaction._id} className="transition hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${TRANSACTION_CLASSES[transaction.type]}`}
                          >
                            {TRANSACTION_LABELS[transaction.type]}
                          </span>

                          {order && (
                            <div className="mt-1 text-xs text-gray-500">
                              Order: #{order.orderNumber}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <div className="font-medium text-gray-900">
                            {transaction.previousStock} → {transaction.newStock}
                          </div>

                          <div className="mt-0.5 text-xs text-gray-500">
                            Quantity: {transaction.quantity}
                          </div>
                        </td>

                        <td className="max-w-[180px] px-4 py-4 text-gray-700">
                          {transaction.reason || '—'}
                        </td>

                        <td className="max-w-[220px] px-4 py-4 text-gray-600">
                          {transaction.note || '—'}
                        </td>

                        <td className="px-4 py-4 text-gray-700">
                          {performer?.name || performer?.email || 'System'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                          {formatDate(transaction.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {!isLoading && !isError && pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-6 py-3">
            <span className="text-sm text-gray-500">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handlePreviousPage}
                disabled={pagination.page <= 1}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={handleNextPage}
                disabled={pagination.page >= pagination.totalPages}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
