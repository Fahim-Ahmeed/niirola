'use client';

import {
  CheckCircle2,
  CircleDot,
  Clock3,
  PackageCheck,
  PackageOpen,
  Truck,
  XCircle,
} from 'lucide-react';

import type { DashboardOrderStats } from '../types/dashboard.types';

interface OrderStatsProps {
  stats: DashboardOrderStats;
}

interface OrderStatusItem {
  key: keyof DashboardOrderStats;
  label: string;
  icon: typeof CircleDot;
  iconClassName: string;
  iconBackground: string;
}

const STATUS_ITEMS: OrderStatusItem[] = [
  {
    key: 'pending',
    label: 'Pending',
    icon: Clock3,
    iconClassName: 'text-[#9E7D4C]',
    iconBackground: 'bg-[#F4EEDF]',
  },
  {
    key: 'confirmed',
    label: 'Confirmed',
    icon: CheckCircle2,
    iconClassName: 'text-[#1F5C45]',
    iconBackground: 'bg-[#E8F1EC]',
  },
  {
    key: 'processing',
    label: 'Processing',
    icon: PackageOpen,
    iconClassName: 'text-[#1F5C45]',
    iconBackground: 'bg-[#E8F1EC]',
  },
  {
    key: 'shipped',
    label: 'Shipped',
    icon: PackageCheck,
    iconClassName: 'text-[#1F5C45]',
    iconBackground: 'bg-[#E8F1EC]',
  },
  {
    key: 'out_for_delivery',
    label: 'Out for delivery',
    icon: Truck,
    iconClassName: 'text-[#9E7D4C]',
    iconBackground: 'bg-[#F4EEDF]',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    icon: CheckCircle2,
    iconClassName: 'text-[#1F5C45]',
    iconBackground: 'bg-[#E8F1EC]',
  },
  {
    key: 'cancelled',
    label: 'Cancelled',
    icon: XCircle,
    iconClassName: 'text-red-600',
    iconBackground: 'bg-red-50',
  },
];

export default function OrderStats({ stats }: OrderStatsProps) {
  const totalOrders = Object.values(stats).reduce((total, count) => total + count, 0);

  return (
    <section
      aria-labelledby="order-stats-heading"
      className="rounded-2xl border border-[#E1E7E2] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="order-stats-heading" className="text-lg font-semibold text-[#164536]">
            Order statistics
          </h2>

          <p className="mt-1 text-sm text-[#6F8075]">
            Current distribution of your orders by status.
          </p>
        </div>

        <div className="mt-2 sm:mt-0 sm:text-right">
          <p className="text-xs font-medium text-[#8A9990]">Total orders</p>

          <p className="text-xl font-bold text-[#1F5C45]">{totalOrders.toLocaleString('en-BD')}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STATUS_ITEMS.map((item) => {
          const Icon = item.icon;
          const count = stats[item.key];

          return (
            <div key={item.key} className="rounded-xl border border-[#EEF1EF] bg-[#FAFBFA] p-4">
              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconBackground}`}
                >
                  <Icon size={18} strokeWidth={2} className={item.iconClassName} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#6F8075]">{item.label}</p>

                  <p className="mt-0.5 text-lg font-bold text-[#263A31]">
                    {count.toLocaleString('en-BD')}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
