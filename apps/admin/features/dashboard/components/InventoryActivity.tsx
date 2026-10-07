'use client';

import Link from 'next/link';
import { ArrowDownToLine, ArrowUpFromLine, ClipboardEdit, Package, RotateCcw } from 'lucide-react';

import type {
  DashboardInventoryActivity,
  DashboardInventoryTransactionType,
} from '../types/dashboard.types';

interface InventoryActivityProps {
  activities: DashboardInventoryActivity[];
}

const transactionConfig: Record<
  DashboardInventoryTransactionType,
  {
    label: string;
    icon: typeof Package;
    className: string;
  }
> = {
  RESTOCK: {
    label: 'Restocked',
    icon: ArrowDownToLine,
    className: 'bg-[#E8F1EC] text-[#1F5C45]',
  },

  ADJUSTMENT: {
    label: 'Adjusted',
    icon: ClipboardEdit,
    className: 'bg-[#F4EEDF] text-[#9E7D4C]',
  },

  ORDER_DEDUCTION: {
    label: 'Order deduction',
    icon: ArrowUpFromLine,
    className: 'bg-[#F6E9E7] text-[#B9827D]',
  },

  ORDER_CANCELLATION: {
    label: 'Order cancellation',
    icon: RotateCcw,
    className: 'bg-[#EEF1EF] text-[#6F8075]',
  },

  REFUND: {
    label: 'Refund',
    icon: RotateCcw,
    className: 'bg-[#F4EEDF] text-[#9E7D4C]',
  },
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-BD', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

function getProductName(activity: DashboardInventoryActivity) {
  if (!activity.variant) {
    return 'Unknown product';
  }

  if (typeof activity.variant.product === 'string') {
    return activity.variant.product;
  }

  return activity.variant.product?.name ?? 'Unknown product';
}

export default function InventoryActivity({ activities }: InventoryActivityProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-[#164536]">Inventory Activity</h2>

          <p className="mt-1 text-xs text-[#6F8075]">Recent stock movements across your store</p>
        </div>

        <Link
          href="/inventory"
          className="text-sm font-semibold text-[#1F5C45] transition hover:text-[#164536]"
        >
          View all
        </Link>
      </div>

      {/* Empty state */}
      {activities.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]">
            <Package size={20} />
          </div>

          <h3 className="text-sm font-semibold text-[#263A31]">No inventory activity</h3>

          <p className="mt-1 max-w-xs text-xs text-[#6F8075]">
            Stock movements will appear here when inventory changes.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#EEF1EF]">
          {activities.map((activity) => {
            const config = transactionConfig[activity.type];
            const Icon = config.icon;

            return (
              <div
                key={activity._id}
                className="flex items-center gap-3 px-5 py-4 transition hover:bg-[#FAFBFA] sm:px-6"
              >
                {/* Transaction icon */}
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.className}`}
                >
                  <Icon size={18} />
                </div>

                {/* Main information */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[#263A31]">{config.label}</p>

                    <span className="rounded-md bg-[#F5F7F5] px-2 py-0.5 font-mono text-[10px] font-medium text-[#6F8075]">
                      {activity.variant?.sku ?? 'Unknown SKU'}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-xs text-[#6F8075]">{getProductName(activity)}</p>

                  <p className="mt-1 text-[11px] text-[#9AA9A0]">
                    {formatDate(activity.createdAt)}
                  </p>
                </div>

                {/* Stock change */}
                <div className="hidden shrink-0 text-right sm:block">
                  <p className="text-xs text-[#9AA9A0]">
                    {activity.previousStock} → {activity.newStock}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[#263A31]">
                    {activity.quantity} unit
                    {activity.quantity !== 1 ? 's' : ''}
                  </p>
                </div>

                {/* Current stock */}
                <div className="hidden w-20 shrink-0 text-right lg:block">
                  <p className="text-[10px] uppercase tracking-wide text-[#9AA9A0]">Stock</p>

                  <p
                    className={`mt-1 text-sm font-bold ${
                      activity.newStock === 0 ? 'text-[#B9827D]' : 'text-[#1F5C45]'
                    }`}
                  >
                    {activity.newStock}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
