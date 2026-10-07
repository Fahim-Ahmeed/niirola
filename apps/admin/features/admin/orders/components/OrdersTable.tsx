'use client';

import { useRouter } from 'next/navigation';

import OrderStatusBadge from './OrderStatusBadge';

import type { AdminOrderListItem } from '../types/order.types';

interface OrdersTableProps {
  orders: AdminOrderListItem[];
  isLoading?: boolean;
}

export default function OrdersTable({ orders, isLoading = false }: OrdersTableProps) {
  const router = useRouter();

  const handleViewOrder = (orderId: string) => {
    router.push(`/orders/${orderId}`);
  };

  if (isLoading) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[1050px] w-full">
          <thead>
            <tr className="border-b border-[#E8EDE9] bg-[#F8FAF8]">
              <TableHeader>Order</TableHeader>
              <TableHeader>Customer</TableHeader>
              <TableHeader>Total</TableHeader>
              <TableHeader>Payment</TableHeader>
              <TableHeader>Order Status</TableHeader>
              <TableHeader>Shipment</TableHeader>
              <TableHeader>Date</TableHeader>
              <TableHeader align="right">Action</TableHeader>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E8EDE9]">
            {orders.map((item) => {
              const order = item.order;
              const payment = item.payment;
              const shipment = item.shipment;

              const customer = getCustomerInfo(order);
              const orderNumber = order.orderNumber;
              return (
                <tr key={order._id} className="group transition hover:bg-[#FAFCFA]">
                  {/* Order */}
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => handleViewOrder(order._id)}
                      className="text-left"
                    >
                      <p className="font-semibold text-[#1F5C45] transition group-hover:text-[#164536]">
                        #{orderNumber}
                      </p>

                      <p className="mt-1 text-xs text-[#8A988F]">
                        {order.items?.length ?? 0} {order.items?.length === 1 ? 'item' : 'items'}
                      </p>
                    </button>
                  </td>

                  {/* Customer */}
                  <td className="px-4 py-4">
                    <div className="min-w-[170px]">
                      <p className="font-medium text-[#263A31]">{customer.name}</p>

                      {customer.phone && (
                        <p className="mt-1 text-xs text-[#7A887F]">{customer.phone}</p>
                      )}

                      {customer.email && (
                        <p className="mt-0.5 max-w-[210px] truncate text-xs text-[#9AA69F]">
                          {customer.email}
                        </p>
                      )}
                    </div>
                  </td>

                  {/* Total */}
                  <td className="px-4 py-4">
                    <div className="whitespace-nowrap">
                      <p className="font-semibold text-[#263A31]">
                        ৳{formatAmount(order.totalAmount)}
                      </p>

                      {order.codAmount !== undefined && order.codAmount !== order.totalAmount && (
                        <p className="mt-1 text-xs text-[#8A988F]">
                          COD ৳{formatAmount(order.codAmount)}
                        </p>
                      )}
                    </div>
                  </td>

                  {/* Payment */}
                  <td className="px-4 py-4">
                    <div className="space-y-1.5">
                      <p className="text-sm font-medium text-[#263A31]">
                        {formatPaymentMethod(order.paymentMethod)}
                      </p>

                      {order.paymentStatus ? (
                        <OrderStatusBadge status={order.paymentStatus} type="payment" />
                      ) : (
                        <span className="text-xs text-[#9AA69F]">No payment status</span>
                      )}

                      {payment?.status && payment.status !== order.paymentStatus && (
                        <p className="text-[11px] text-[#9AA69F]">
                          Transaction: {formatTransactionStatus(payment.status)}
                        </p>
                      )}
                    </div>
                  </td>

                  {/* Order Status */}
                  <td className="px-4 py-4">
                    <OrderStatusBadge status={order.status} type="order" />
                  </td>

                  {/* Shipment */}
                  <td className="px-4 py-4">
                    {shipment?.status ? (
                      <div className="space-y-1.5">
                        <OrderStatusBadge status={shipment.status} type="shipment" />

                        {shipment.trackingNumber && (
                          <p className="text-xs text-[#8A988F]">{shipment.trackingNumber}</p>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-[#9AA69F]">Not assigned</span>
                    )}
                  </td>

                  {/* Date */}
                  <td className="px-4 py-4">
                    <div className="whitespace-nowrap">
                      <p className="text-sm text-[#52645A]">{formatDate(order.createdAt)}</p>

                      <p className="mt-1 text-xs text-[#9AA69F]">{formatTime(order.createdAt)}</p>
                    </div>
                  </td>

                  {/* Action */}
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleViewOrder(order._id)}
                      className="rounded-lg border border-[#DDE5DF] bg-white px-3 py-2 text-sm font-semibold text-[#1F5C45] transition hover:border-[#1F5C45] hover:bg-[#F8FAF8] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
                    >
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/*
 * ============================================================================
 * Table Header
 * ============================================================================
 */

interface TableHeaderProps {
  children: React.ReactNode;
  align?: 'left' | 'right';
}

function TableHeader({ children, align = 'left' }: TableHeaderProps) {
  return (
    <th
      scope="col"
      className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[#7A887F] ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      {children}
    </th>
  );
}

/*
 * ============================================================================
 * Customer Helpers
 * ============================================================================
 */

function getCustomerInfo(order: AdminOrderListItem['order']) {
  const customer = order.user;

  if (customer && typeof customer === 'object') {
    return {
      name:
        customer.name ||
        [order.shippingAddress?.firstName, order.shippingAddress?.lastName]
          .filter(Boolean)
          .join(' ') ||
        'Guest Customer',

      phone: customer.phone || order.shippingAddress?.phone || '',

      email: customer.email || order.shippingAddress?.email || '',
    };
  }

  return {
    name:
      [order.shippingAddress?.firstName, order.shippingAddress?.lastName]
        .filter(Boolean)
        .join(' ') || 'Guest Customer',

    phone: order.shippingAddress?.phone || '',

    email: order.shippingAddress?.email || '',
  };
}

/*
 * ============================================================================
 * Formatting
 * ============================================================================
 */

function formatAmount(amount: number | undefined) {
  if (amount === undefined || amount === null) {
    return '0';
  }

  return new Intl.NumberFormat('en-BD', {
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-BD', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-BD', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function formatPaymentMethod(method: AdminOrderListItem['order']['paymentMethod']) {
  switch (method) {
    case 'COD':
      return 'Cash on Delivery';

    case 'SSLCOMMERZ':
      return 'SSLCOMMERZ';

    case 'BKASH':
      return 'bKash';

    default:
      return method;
  }
}

function formatTransactionStatus(status: NonNullable<AdminOrderListItem['payment']>['status']) {
  switch (status) {
    case 'pending':
      return 'Pending';

    case 'paid':
      return 'Paid';

    case 'failed':
      return 'Failed';

    case 'cancelled':
      return 'Cancelled';

    case 'refunded':
      return 'Refunded';

    default:
      return status;
  }
}
