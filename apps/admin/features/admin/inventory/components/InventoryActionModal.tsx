'use client';

import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';

import { useAdjustInventory, useRestockInventory } from '../hooks/useInventory';

import type {
  AdminInventoryListItem,
  AdjustInventoryPayload,
  RestockInventoryPayload,
} from '../types/inventory.types';

type InventoryActionType = 'RESTOCK' | 'ADJUST';

interface InventoryActionModalProps {
  isOpen: boolean;
  action: InventoryActionType;
  item: AdminInventoryListItem | null;
  onClose: () => void;
}

export default function InventoryActionModal({
  isOpen,
  action,
  item,
  onClose,
}: InventoryActionModalProps) {
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showAdjustmentConfirmation, setShowAdjustmentConfirmation] = useState(false);

  const isSubmitLockedRef = useRef(false);

  const { restock, isLoading: isRestocking } = useRestockInventory();
  const { adjust, isLoading: isAdjusting } = useAdjustInventory();

  const isSubmitting = isRestocking || isAdjusting;

  if (!isOpen || !item) {
    return null;
  }

  const productName = item.variant.product?.name ?? 'Unknown product';
  const currentStock = item.variant.stockQuantity;
  const parsedQuantity = Number(quantity);

  const newStock =
    action === 'ADJUST' && Number.isInteger(parsedQuantity) ? currentStock + parsedQuantity : null;

  const handleClose = () => {
    if (isSubmitting || showAdjustmentConfirmation) return;

    onClose();
  };

  const validateForm = () => {
    setError(null);

    if (!Number.isInteger(parsedQuantity)) {
      setError('Quantity must be a whole number.');
      return false;
    }

    if (action === 'RESTOCK' && parsedQuantity <= 0) {
      setError('Restock quantity must be greater than zero.');
      return false;
    }

    if (action === 'ADJUST' && parsedQuantity === 0) {
      setError('Adjustment quantity cannot be zero.');
      return false;
    }

    if (action === 'ADJUST' && !reason.trim()) {
      setError('Reason is required for inventory adjustment.');
      return false;
    }

    if (action === 'ADJUST' && currentStock + parsedQuantity < 0) {
      setError(`Adjustment would make stock negative. Current stock is ${currentStock}.`);
      return false;
    }

    return true;
  };

  const executeAction = async () => {
    if (isSubmitLockedRef.current) {
      return;
    }

    isSubmitLockedRef.current = true;
    setError(null);

    try {
      if (action === 'RESTOCK') {
        const payload: RestockInventoryPayload = {
          quantity: parsedQuantity,
          ...(reason.trim() ? { reason: reason.trim() } : {}),
          ...(note.trim() ? { note: note.trim() } : {}),
        };

        await restock(item.variant._id, payload);

        toast.success('Inventory restocked successfully.');
      } else {
        const payload: AdjustInventoryPayload = {
          quantity: parsedQuantity,
          reason: reason.trim(),
          ...(note.trim() ? { note: note.trim() } : {}),
        };

        await adjust(item.variant._id, payload);

        toast.success('Inventory adjusted successfully.');
      }

      setShowAdjustmentConfirmation(false);
      onClose();
    } catch (requestError) {
      const message =
        requestError &&
        typeof requestError === 'object' &&
        'data' in requestError &&
        requestError.data &&
        typeof requestError.data === 'object' &&
        'message' in requestError.data &&
        typeof requestError.data.message === 'string'
          ? requestError.data.message
          : 'Failed to update inventory. Please try again.';

      setError(message);
      setShowAdjustmentConfirmation(false);
    } finally {
      isSubmitLockedRef.current = false;
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (action === 'ADJUST') {
      setShowAdjustmentConfirmation(true);
      return;
    }

    void executeAction();
  };

  const handleConfirmAdjustment = () => {
    void executeAction();
  };

  const title = action === 'RESTOCK' ? 'Restock inventory' : 'Adjust inventory';

  const description =
    action === 'RESTOCK'
      ? 'Add stock to this variant.'
      : 'Increase or decrease the current stock manually.';

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="inventory-action-modal-title"
      >
        <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="inventory-action-modal-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  {title}
                </h2>

                <p className="mt-1 text-sm text-gray-500">{description}</p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ✕
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4 px-6 py-5">
              <div className="rounded-lg bg-gray-50 px-4 py-3">
                <p className="text-sm font-medium text-gray-900">{productName}</p>

                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                  <span>SKU: {item.variant.sku}</span>
                  <span>Current stock: {currentStock}</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="inventory-action-quantity"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Quantity
                </label>

                <input
                  id="inventory-action-quantity"
                  type="number"
                  step="1"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  placeholder={action === 'ADJUST' ? 'e.g. 10 or -5' : 'e.g. 20'}
                  disabled={isSubmitting}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50"
                />

                {action === 'ADJUST' && (
                  <p className="mt-1 text-xs text-gray-500">
                    Use a positive number to increase stock and a negative number to decrease it.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inventory-action-reason"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Reason
                  {action === 'ADJUST' && <span className="ml-1 text-red-500">*</span>}
                </label>

                <input
                  id="inventory-action-reason"
                  type="text"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder={
                    action === 'RESTOCK' ? 'e.g. Supplier restock' : 'e.g. Damaged items removed'
                  }
                  maxLength={500}
                  disabled={isSubmitting}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50"
                />
              </div>

              <div>
                <label
                  htmlFor="inventory-action-note"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Note
                </label>

                <textarea
                  id="inventory-action-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Optional internal note..."
                  maxLength={1000}
                  rows={3}
                  disabled={isSubmitting}
                  className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : action === 'RESTOCK' ? 'Restock' : 'Apply adjustment'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {showAdjustmentConfirmation && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inventory-adjustment-confirmation-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl">
            <div className="px-6 py-5">
              <h3
                id="inventory-adjustment-confirmation-title"
                className="text-lg font-semibold text-gray-900"
              >
                Confirm inventory adjustment
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Please review the stock change before applying it.
              </p>

              <div className="mt-4 rounded-lg bg-gray-50 p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Product</span>
                    <span className="text-right font-medium text-gray-900">{productName}</span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">SKU</span>
                    <span className="font-medium text-gray-900">{item.variant.sku}</span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Current stock</span>
                    <span className="font-medium text-gray-900">{currentStock}</span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Adjustment</span>
                    <span className="font-semibold text-gray-900">
                      {parsedQuantity > 0 ? '+' : ''}
                      {parsedQuantity}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4 border-t border-gray-200 pt-2">
                    <span className="font-medium text-gray-700">New stock</span>
                    <span className="font-semibold text-[#1F5C45]">{newStock}</span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Reason</span>
                    <span className="max-w-[220px] text-right font-medium text-gray-900">
                      {reason.trim()}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm text-gray-600">
                Are you sure you want to apply this inventory adjustment?
              </p>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
              <button
                type="button"
                onClick={() => setShowAdjustmentConfirmation(false)}
                disabled={isSubmitting}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Back
              </button>

              <button
                type="button"
                onClick={handleConfirmAdjustment}
                disabled={isSubmitting}
                className="rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? 'Applying...' : 'Confirm adjustment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
