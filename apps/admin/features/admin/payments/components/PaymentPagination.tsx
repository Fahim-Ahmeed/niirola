'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaymentPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  limit: number;
  onPageChange: (page: number) => void;
}

export default function PaymentPagination({
  page,
  totalPages,
  totalItems,
  limit,
  onPageChange,
}: PaymentPaginationProps) {
  if (totalItems === 0 || totalPages <= 1) {
    return null;
  }

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#E1E7E2] bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-[#718078]">
        Showing <span className="font-medium text-[#52645A]">{startItem}</span> to{' '}
        <span className="font-medium text-[#52645A]">{endItem}</span> of{' '}
        <span className="font-medium text-[#52645A]">{totalItems}</span> payments
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE5DF] bg-white text-[#52645A] transition hover:border-[#1F5C45] hover:bg-[#E8F1EC] hover:text-[#1F5C45] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={16} />
        </button>

        <span className="min-w-[90px] text-center text-xs font-medium text-[#52645A]">
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE5DF] bg-white text-[#52645A] transition hover:border-[#1F5C45] hover:bg-[#E8F1EC] hover:text-[#1F5C45] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
