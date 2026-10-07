'use client';

import { useState } from 'react';

import InventoryActionModal from './InventoryActionModal';
import InventoryStatusBadge from './InventoryStatusBadge';
import InventoryHistoryModal from './InventoryHistoryModal';
import type { AdminInventoryListItem } from '../types/inventory.types';

type InventoryActionType = 'RESTOCK' | 'ADJUST';

interface InventoryTableProps {
  items: AdminInventoryListItem[];
  page: number;
  totalPages: number;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

export default function InventoryTable({
  items,
  page,
  totalPages,
  onPreviousPage,
  onNextPage,
}: InventoryTableProps) {
  const [selectedItem, setSelectedItem] = useState<AdminInventoryListItem | null>(null);

  const [action, setAction] = useState<InventoryActionType>('RESTOCK');

  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const [historyItem, setHistoryItem] = useState<AdminInventoryListItem | null>(null);
  const openActionModal = (item: AdminInventoryListItem, nextAction: InventoryActionType) => {
    setSelectedItem(item);
    setAction(nextAction);
    setIsActionModalOpen(true);
  };

  const closeActionModal = () => {
    setIsActionModalOpen(false);
    setSelectedItem(null);
  };
  const openHistoryModal = (item: AdminInventoryListItem) => {
    setHistoryItem(item);
    setIsHistoryModalOpen(true);
  };

  const closeHistoryModal = () => {
    setIsHistoryModalOpen(false);
    setHistoryItem(null);
  };
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 font-semibold text-gray-700">Product</th>

                <th className="px-4 py-3 font-semibold text-gray-700">SKU</th>

                <th className="px-4 py-3 font-semibold text-gray-700">Price</th>

                <th className="px-4 py-3 font-semibold text-gray-700">Stock</th>

                <th className="px-4 py-3 font-semibold text-gray-700">Status</th>

                <th className="px-4 py-3 font-semibold text-gray-700">Active</th>

                <th className="px-4 py-3 text-right font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {items.map((item) => (
                <tr key={item.variant._id} className="transition hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="font-medium text-gray-900">
                      {item.variant.product?.name ?? 'Unknown product'}
                    </div>

                    {item.variant.unitName && (
                      <div className="mt-0.5 text-xs text-gray-500">{item.variant.unitName}</div>
                    )}
                  </td>

                  <td className="px-4 py-4 font-mono text-xs text-gray-600">{item.variant.sku}</td>

                  <td className="px-4 py-4 text-gray-700">
                    ৳{item.variant.price.toLocaleString()}
                  </td>

                  <td className="px-4 py-4">
                    <div className="font-medium text-gray-900">{item.variant.stockQuantity}</div>

                    <div className="text-xs text-gray-500">
                      Threshold: {item.variant.lowStockThreshold}
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <InventoryStatusBadge status={item.stockStatus} />
                  </td>

                  <td className="px-4 py-4 text-gray-700">
                    {item.variant.isActive ? 'Active' : 'Inactive'}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openActionModal(item, 'RESTOCK')}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        Restock
                      </button>

                      <button
                        type="button"
                        onClick={() => openActionModal(item, 'ADJUST')}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        Adjust
                      </button>

                      <button
                        type="button"
                        onClick={() => openHistoryModal(item)}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        History
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
            <span className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onPreviousPage}
                disabled={page <= 1}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={onNextPage}
                disabled={page >= totalPages}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <InventoryActionModal
        key={`${action}-${selectedItem?.variant._id ?? 'none'}`}
        isOpen={isActionModalOpen}
        action={action}
        item={selectedItem}
        onClose={closeActionModal}
      />
      <InventoryHistoryModal
        key={historyItem?.variant._id ?? 'history-none'}
        isOpen={isHistoryModalOpen}
        variantId={historyItem?.variant._id ?? null}
        productName={historyItem?.variant.product?.name}
        sku={historyItem?.variant.sku}
        onClose={closeHistoryModal}
      />
    </>
  );
}
