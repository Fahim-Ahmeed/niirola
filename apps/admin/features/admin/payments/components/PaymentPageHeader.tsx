'use client';

import { CreditCard, RefreshCw } from 'lucide-react';

interface PaymentPageHeaderProps {
  isFetching?: boolean;
  onRefresh?: () => void;
}

export default function PaymentPageHeader({
  isFetching = false,
  onRefresh,
}: PaymentPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
            <CreditCard size={18} />
          </div>

          <h1 className="text-xl font-semibold text-[#263A31]">Payments</h1>
        </div>

        <p className="mt-1 text-sm text-[#718078]">
          View and monitor customer payment transactions.
        </p>
      </div>

      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DDE5DF] bg-white px-4 py-2.5 text-sm font-medium text-[#263A31] transition hover:bg-[#F6F9F7] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      )}
    </div>
  );
}
