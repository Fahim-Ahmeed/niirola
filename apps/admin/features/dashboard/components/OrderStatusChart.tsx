'use client';

import { CheckCircle2, Clock3, PackageCheck, Truck, XCircle } from 'lucide-react';

import type { DashboardOrderStats } from '../types/dashboard.types';

interface OrderStatusChartProps {
  stats: DashboardOrderStats;
}

interface OrderStatusItem {
  key: keyof DashboardOrderStats;
  label: string;
  icon: typeof Clock3;
  className: string;
  iconClassName: string;
}

const ORDER_STATUS_ITEMS: OrderStatusItem[] = [
  {
    key: 'pending',
    label: 'Pending',
    icon: Clock3,
    className: 'bg-[#F4EEDF]',
    iconClassName: 'text-[#9E7D4C]',
  },
  {
    key: 'confirmed',
    label: 'Confirmed',
    icon: CheckCircle2,
    className: 'bg-[#E8F1EC]',
    iconClassName: 'text-[#1F5C45]',
  },
  {
    key: 'processing',
    label: 'Processing',
    icon: PackageCheck,
    className: 'bg-[#E8F1EC]',
    iconClassName: 'text-[#1F5C45]',
  },
  {
    key: 'shipped',
    label: 'Shipped',
    icon: Truck,
    className: 'bg-[#E8F1EC]',
    iconClassName: 'text-[#1F5C45]',
  },
  {
    key: 'out_for_delivery',
    label: 'Out for delivery',
    icon: Truck,
    className: 'bg-[#F4EEDF]',
    iconClassName: 'text-[#9E7D4C]',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    icon: CheckCircle2,
    className: 'bg-[#E8F1EC]',
    iconClassName: 'text-[#1F5C45]',
  },
  {
    key: 'cancelled',
    label: 'Cancelled',
    icon: XCircle,
    className: 'bg-[#F6E9E7]',
    iconClassName: 'text-[#B9827D]',
  },
];

const formatNumber = (value: number): string => {
  return value.toLocaleString('en-BD');
};

export default function OrderStatusChart({ stats }: OrderStatusChartProps) {
  const totalOrders = Object.values(stats).reduce((total, count) => total + count, 0);

  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white">
      {/* Header */}

      <div className="border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
        <h2 className="text-base font-semibold text-[#164536]">Order Status</h2>

        <p className="mt-1 text-xs text-[#6F8075]">Current order distribution</p>
      </div>

      {/* Summary */}

      <div className="px-5 py-5 sm:px-6">
        <div className="rounded-xl bg-[#F7F8F5] px-4 py-4">
          <p className="text-xs font-medium text-[#6F8075]">Total orders</p>

          <p className="mt-1 text-2xl font-bold tracking-tight text-[#164536]">
            {formatNumber(totalOrders)}
          </p>
        </div>

        {/* Status list */}

        <div className="mt-5 space-y-3">
          {ORDER_STATUS_ITEMS.map((item) => {
            const Icon = item.icon;
            const count = stats[item.key];

            const percentage = totalOrders > 0 ? (count / totalOrders) * 100 : 0;

            return (
              <div key={item.key}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.className}`}
                    >
                      <Icon size={15} strokeWidth={2} className={item.iconClassName} />
                    </div>

                    <span className="truncate text-sm font-medium text-[#263A31]">
                      {item.label}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-semibold text-[#263A31]">
                      {formatNumber(count)}
                    </span>

                    <span className="w-12 text-right text-xs text-[#8A9990]">
                      {percentage.toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* Progress bar */}

                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EEF1EF]"
                  role="progressbar"
                  aria-label={`${item.label} orders`}
                  aria-valuenow={count}
                  aria-valuemin={0}
                  aria-valuemax={totalOrders}
                >
                  <div
                    className="h-full rounded-full bg-[#1F5C45] transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
