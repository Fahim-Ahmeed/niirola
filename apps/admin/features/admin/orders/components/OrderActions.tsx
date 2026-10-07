'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  useAddAdminOrderNoteMutation,
  useCancelAdminOrderMutation,
  useConfirmAdminOrderMutation,
} from '../api/orderApi';

import type { AdminOrder } from '../types/order.types';

import OrderActionModal from './OrderActionModal';

interface OrderActionsProps {
  order: AdminOrder;
}

type ActionType = 'confirm' | 'cancel' | 'note' | null;

export default function OrderActions({ order }: OrderActionsProps) {
  const [activeAction, setActiveAction] = useState<ActionType>(null);

  const [confirmOrder, { isLoading: isConfirming }] = useConfirmAdminOrderMutation();

  const [cancelOrder, { isLoading: isCancelling }] = useCancelAdminOrderMutation();

  const [addNote, { isLoading: isAddingNote }] = useAddAdminOrderNoteMutation();

  const isLoading = isConfirming || isCancelling || isAddingNote;

  // ------------------------------------------------------------
  // Order action permissions
  // ------------------------------------------------------------

  const canConfirm = order.status === 'pending';

  const canCancel = order.status === 'pending' || order.status === 'confirmed';

  // ------------------------------------------------------------
  // Confirm order
  // ------------------------------------------------------------

  const handleConfirm = async (note?: string) => {
    try {
      await confirmOrder({
        orderId: order._id,
        note: note?.trim() || undefined,
      }).unwrap();

      toast.success('Order confirmed successfully');

      setActiveAction(null);
    } catch (error) {
      console.error('Failed to confirm order:', error);

      toast.error('Failed to confirm order. Please try again.');
    }
  };

  // ------------------------------------------------------------
  // Cancel order
  // ------------------------------------------------------------

  const handleCancel = async (note?: string) => {
    try {
      await cancelOrder({
        orderId: order._id,
        note: note?.trim() || undefined,
      }).unwrap();

      toast.success('Order cancelled successfully');

      setActiveAction(null);
    } catch (error) {
      console.error('Failed to cancel order:', error);

      toast.error('Failed to cancel order. Please try again.');
    }
  };

  // ------------------------------------------------------------
  // Add internal note
  // ------------------------------------------------------------

  const handleAddNote = async (note?: string) => {
    const trimmedNote = note?.trim();

    if (!trimmedNote) {
      return;
    }

    try {
      await addNote({
        orderId: order._id,
        note: trimmedNote,
      }).unwrap();

      toast.success('Internal note added successfully');

      setActiveAction(null);
    } catch (error) {
      console.error('Failed to add order note:', error);

      toast.error('Failed to add internal note. Please try again.');
    }
  };

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------

  return (
    <>
      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {canConfirm && (
          <button
            type="button"
            onClick={() => setActiveAction('confirm')}
            disabled={isLoading}
            className="rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm Order
          </button>
        )}

        {canCancel && (
          <button
            type="button"
            onClick={() => setActiveAction('cancel')}
            disabled={isLoading}
            className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel Order
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveAction('note')}
          disabled={isLoading}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add Internal Note
        </button>
      </div>

      {/* Confirm Order Modal */}
      <OrderActionModal
        key="confirm"
        open={activeAction === 'confirm'}
        title="Confirm Order"
        description="Confirming this order will finalize the order and reserve the required inventory."
        confirmLabel="Confirm Order"
        cancelLabel="Keep Order"
        notePlaceholder="Optional confirmation note..."
        isLoading={isConfirming}
        onConfirm={handleConfirm}
        onClose={() => setActiveAction(null)}
      />

      {/* Cancel Order Modal */}
      <OrderActionModal
        key="cancel"
        open={activeAction === 'cancel'}
        title="Cancel Order"
        description="Are you sure you want to cancel this order? A confirmed order may restore its reserved inventory."
        confirmLabel="Cancel Order"
        cancelLabel="Keep Order"
        destructive
        notePlaceholder="Reason for cancellation..."
        isLoading={isCancelling}
        onConfirm={handleCancel}
        onClose={() => setActiveAction(null)}
      />

      {/* Add Internal Note Modal */}
      <OrderActionModal
        key="note"
        open={activeAction === 'note'}
        title="Add Internal Note"
        description="This note will be visible to admins only and will not be shown to the customer."
        confirmLabel="Add Note"
        cancelLabel="Close"
        requireNote
        notePlaceholder="Write an internal note..."
        isLoading={isAddingNote}
        onConfirm={handleAddNote}
        onClose={() => setActiveAction(null)}
      />
    </>
  );
}
