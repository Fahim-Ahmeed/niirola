'use client';

import { useMemo } from 'react';

import { X } from 'lucide-react';

import { useInventoryHistory } from '../hooks/useInventory';

import type { AdminInventoryTransaction } from '../types/inventory.types';

interface InventoryHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  variantId: string;
  variantSku?: string;
}

const formatDateTime = (value: string) => {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
};

const getInventoryTransactionTypeLabel = (type: AdminInventoryTransaction['type']) => {
  switch (type) {
    case 'RESTOCK':
      return 'Restock';

    case 'ORDER_DEDUCTION':
      return 'Order Deduction';

    case 'ORDER_CANCELLATION':
      return 'Order Cancellation';

    case 'ADJUSTMENT':
      return 'Adjustment';

    default:
      return type;
  }
};

const getTransactionTypeClassName = (type: AdminInventoryTransaction['type']) => {
  switch (type) {
    case 'RESTOCK':
      return 'bg-green-100 text-green-700';

    case 'ORDER_DEDUCTION':
      return 'bg-red-100 text-red-700';

    case 'ORDER_CANCELLATION':
      return 'bg-blue-100 text-blue-700';

    case 'ADJUSTMENT':
      return 'bg-yellow-100 text-yellow-700';

    default:
      return 'bg-gray-100 text-gray-700';
  }
};

export default function InventoryHistoryModal({
  isOpen,
  onClose,
  variantId,
  variantSku,
}: InventoryHistoryModalProps) {
  const { data, isLoading, isFetching, isError } = useInventoryHistory(variantId, {
    page: 1,
    limit: 50,
    sortOrder: 'desc',
  });

  const transactions = useMemo(() => {
    return data?.data?.transactions ?? [];
  }, [data]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Inventory History</h2>

            {variantSku && <p className="mt-1 text-sm text-gray-500">Variant: {variantSku}</p>}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close inventory history"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-auto">
          {isLoading || isFetching ? (
            <div className="flex min-h-64 items-center justify-center">
              <p className="text-sm text-gray-500">Loading inventory history...</p>
            </div>
          ) : isError ? (
            <div className="flex min-h-64 items-center justify-center px-6">
              <p className="text-sm text-red-600">Failed to load inventory history.</p>
            </div>
          ) : transactions.length === 0 ? (
            <div className="flex min-h-64 items-center justify-center px-6">
              <p className="text-sm text-gray-500">No inventory transactions found.</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="sticky top-0 z-10 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Date
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Type
                  </th>

                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Quantity
                  </th>

                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Stock
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Performed By
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Order
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Reason
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 bg-white">
                {transactions.map((transaction) => {
                  const performer =
                    typeof transaction.performedBy === 'object' ? transaction.performedBy : null;

                  const order = typeof transaction.order === 'object' ? transaction.order : null;

                  return (
                    <tr key={transaction._id} className="transition hover:bg-gray-50">
                      {/* Date */}
                      <td className="whitespace-nowrap px-4 py-4 align-top">
                        <p className="text-sm font-medium text-gray-900">
                          {formatDateTime(transaction.createdAt)}
                        </p>
                      </td>

                      {/* Type */}
                      <td className="px-4 py-4 align-top">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getTransactionTypeClassName(
                            transaction.type,
                          )}`}
                        >
                          {getInventoryTransactionTypeLabel(transaction.type)}
                        </span>
                      </td>

                      {/* Quantity */}
                      <td className="px-4 py-4 text-right align-top">
                        <span className="text-sm font-semibold text-gray-900">
                          {transaction.type === 'ORDER_DEDUCTION'
                            ? `-${transaction.quantity}`
                            : transaction.type === 'ORDER_CANCELLATION'
                              ? `+${transaction.quantity}`
                              : transaction.quantity}
                        </span>
                      </td>

                      {/* Stock */}
                      <td className="px-4 py-4 text-right align-top">
                        <div className="text-sm">
                          <span className="text-gray-500">{transaction.previousStock}</span>

                          <span className="mx-1 text-gray-400">→</span>

                          <span className="font-semibold text-gray-900">
                            {transaction.newStock}
                          </span>
                        </div>
                      </td>

                      {/* Performed By */}
                      <td className="px-4 py-4 align-top">
                        {performer ? (
                          <div>
                            <p className="font-medium text-gray-900">{performer.name || 'Admin'}</p>

                            {performer.email && (
                              <p className="mt-0.5 text-xs text-gray-500">{performer.email}</p>
                            )}

                            {performer.role && (
                              <p className="mt-1 text-xs capitalize text-gray-400">
                                {performer.role.replace(/_/g, ' ')}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div>
                            <p className="font-medium text-gray-700">System</p>

                            <p className="mt-0.5 text-xs text-gray-500">Automatic operation</p>
                          </div>
                        )}
                      </td>

                      {/* Order */}
                      <td className="px-4 py-4 align-top">
                        {order ? (
                          <div>
                            <p className="font-medium text-gray-900">#{order.orderNumber}</p>

                            <p className="mt-0.5 text-xs text-gray-500">Order</p>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">—</span>
                        )}
                      </td>

                      {/* Reason */}
                      <td className="max-w-xs px-4 py-4 align-top">
                        <p className="text-sm text-gray-700">{transaction.reason || '—'}</p>

                        {transaction.note && (
                          <p className="mt-1 text-xs text-gray-500">{transaction.note}</p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t bg-gray-50 px-6 py-3">
          <p className="text-xs text-gray-500">
            Showing {transactions.length} transaction
            {transactions.length === 1 ? '' : 's'}
          </p>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
