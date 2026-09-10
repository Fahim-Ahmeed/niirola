'use client';

import { AlertTriangle, UserCheck, UserX } from 'lucide-react';

interface CustomerStatusDialogProps {
  open: boolean;
  customerName?: string;
  action: 'activate' | 'deactivate';
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const CustomerStatusDialog = ({
  open,
  customerName,
  action,
  isLoading = false,
  onConfirm,
  onCancel,
}: CustomerStatusDialogProps) => {
  if (!open) {
    return null;
  }

  const isActivate = action === 'activate';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-status-dialog-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        {/* Icon */}
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-full ${
            isActivate ? 'bg-[#E8F1EC] text-[#1F5C45]' : 'bg-[#F6E9E7] text-[#B9827D]'
          }`}
        >
          {isActivate ? <UserCheck className="h-5 w-5" /> : <UserX className="h-5 w-5" />}
        </div>

        {/* Content */}
        <div className="mt-4">
          <h2 id="customer-status-dialog-title" className="text-lg font-semibold text-gray-900">
            {isActivate ? 'Activate customer?' : 'Deactivate customer?'}
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {isActivate
              ? `Are you sure you want to activate ${customerName || 'this customer'}?`
              : `Are you sure you want to deactivate ${customerName || 'this customer'}?`}
          </p>

          {!isActivate && (
            <div className="mt-4 flex gap-3 rounded-lg bg-[#F6E9E7] p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B9827D]" />

              <p className="text-xs leading-5 text-[#8F625E]">
                The customer account will become inactive and will no longer be treated as an active
                customer.
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              isActivate ? 'bg-[#1F5C45] hover:bg-[#164536]' : 'bg-[#B9827D] hover:bg-[#9F6B66]'
            }`}
          >
            {isLoading ? 'Processing...' : isActivate ? 'Activate' : 'Deactivate'}
          </button>
        </div>
      </div>
    </div>
  );
};
