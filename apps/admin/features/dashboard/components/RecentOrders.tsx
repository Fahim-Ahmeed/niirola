'use client';

import Link from 'next/link';

import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  Clock3,
  Package,
  Truck,
  XCircle,
} from 'lucide-react';

import type { DashboardRecentOrder } from '../types/dashboard.types';

interface RecentOrdersProps {
  orders: DashboardRecentOrder[];
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (date?: string | null): string => {
  if (!date) {
    return '—';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate);
};

const getStatusConfig = (status: string) => {
  switch (status) {
    case 'pending':
      return {
        label: 'Pending',
        icon: Clock3,
        className: 'bg-[#F4EEDF] text-[#9E7D4C]',
      };

    case 'confirmed':
      return {
        label: 'Confirmed',
        icon: CircleCheck,
        className: 'bg-[#E8F1EC] text-[#1F5C45]',
      };

    case 'processing':
      return {
        label: 'Processing',
        icon: Package,
        className: 'bg-[#E8F1EC] text-[#1F5C45]',
      };

    case 'shipped':
      return {
        label: 'Shipped',
        icon: Truck,
        className: 'bg-[#E8F1EC] text-[#1F5C45]',
      };

    case 'out_for_delivery':
      return {
        label: 'Out for delivery',
        icon: Truck,
        className: 'bg-[#F4EEDF] text-[#9E7D4C]',
      };

    case 'delivered':
      return {
        label: 'Delivered',
        icon: CircleCheck,
        className: 'bg-[#E8F1EC] text-[#1F5C45]',
      };

    case 'cancelled':
      return {
        label: 'Cancelled',
        icon: XCircle,
        className: 'bg-[#F6E9E7] text-[#B9827D]',
      };

    default:
      return {
        label: status.replace(/_/g, ' '),
        icon: Package,
        className: 'bg-[#EEF1EF] text-[#6F8075]',
      };
  }
};

export default function RecentOrders({ orders }: RecentOrdersProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-[#164536]">Recent Orders</h2>

          <p className="mt-1 text-xs text-[#6F8075]">Latest orders placed by customers</p>
        </div>

        <Link
          href="/orders"
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#1F5C45] transition hover:text-[#164536]"
        >
          View all
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Empty state */}
      {orders.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]">
            <Package size={21} />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-[#263A31]">No orders yet</h3>

          <p className="mt-1 max-w-xs text-xs leading-5 text-[#8A9990]">
            Recent customer orders will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#EEF1EF] bg-[#FAFBFA]">
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[#8A9990]">
                    Customer
                  </th>

                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[#8A9990]">
                    Items
                  </th>

                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[#8A9990]">
                    Amount
                  </th>

                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[#8A9990]">
                    Status
                  </th>

                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-[#8A9990]">
                    Date
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EEF1EF]">
                {orders.map((order) => {
                  const status = getStatusConfig(order.status);
                  const StatusIcon = status.icon;

                  const customerName = order.user?.name ?? 'Unknown Customer';

                  const customerEmail = order.user?.email ?? 'No email available';

                  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

                  return (
                    <tr key={order._id} className="transition hover:bg-[#FAFBFA]">
                      <td className="px-6 py-4">
                        <div className="min-w-0">
                          <p
                            className="max-w-40 truncate text-sm font-semibold text-[#263A31]"
                            title={customerName}
                          >
                            {customerName}
                          </p>

                          <p className="mt-0.5 text-xs font-semibold text-[#1F5C45]">
                            #{order.orderNumber}
                          </p>

                          <p
                            className="mt-0.5 max-w-48 truncate text-xs text-[#8A9990]"
                            title={customerEmail}
                          >
                            {customerEmail}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-[#263A31]">
                          {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </p>

                        <p
                          className="mt-0.5 max-w-40 truncate text-xs text-[#8A9990]"
                          title={order.items[0]?.name}
                        >
                          {order.items[0]?.name ?? 'No item information'}
                          {order.items.length > 1 ? ` +${order.items.length - 1}` : ''}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <p className="text-sm font-semibold text-[#164536]">
                          {formatCurrency(order.totalAmount)}
                        </p>

                        <p className="mt-0.5 text-xs text-[#8A9990]">
                          {formatCurrency(order.subtotal)} subtotal
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
                        >
                          <StatusIcon size={13} />
                          {status.label}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 text-xs text-[#6F8075]">
                          <CalendarDays size={13} />
                          {formatDate(order.createdAt)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="divide-y divide-[#EEF1EF] md:hidden">
            {orders.map((order) => {
              const status = getStatusConfig(order.status);
              const StatusIcon = status.icon;

              const customerName = order.user?.name ?? 'Unknown Customer';

              const customerEmail = order.user?.email ?? 'No email available';

              const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

              return (
                <article key={order._id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#263A31]">
                        {customerName}
                      </p>

                      <p className="mt-0.5 text-xs font-semibold text-[#1F5C45]">
                        #{order.orderNumber}
                      </p>

                      <p className="mt-0.5 truncate text-xs text-[#8A9990]">{customerEmail}</p>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold ${status.className}`}
                    >
                      <StatusIcon size={12} />
                      {status.label}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-[#8A9990]">
                        Items
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#263A31]">
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-[#8A9990]">
                        Total
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#164536]">
                        {formatCurrency(order.totalAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 text-xs text-[#8A9990]">
                    <CalendarDays size={13} />
                    {formatDate(order.createdAt)}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
