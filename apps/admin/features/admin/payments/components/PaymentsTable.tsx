'use client';

import Link from 'next/link';
import { Eye } from 'lucide-react';

import PaymentStatusBadge from './PaymentStatusBadge';

import type { AdminPaymentListItem } from '../types/payment.types';

interface PaymentsTableProps {
  payments: AdminPaymentListItem[];
}

export default function PaymentsTable({ payments }: PaymentsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[1100px] w-full border-collapse">
          <thead>
            <tr className="border-b border-[#E8EDEA] bg-[#F8FAF9]">
              <TableHeader>Payment</TableHeader>
              <TableHeader>Order</TableHeader>
              <TableHeader>Customer</TableHeader>
              <TableHeader>Type</TableHeader>
              <TableHeader>Gateway</TableHeader>
              <TableHeader>Amount</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader>Paid At</TableHeader>
              <TableHeader align="right">Action</TableHeader>
            </tr>
          </thead>

          <tbody>
            {payments.map((payment) => (
              <PaymentRow key={payment._id} payment={payment} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface TableHeaderProps {
  children: React.ReactNode;
  align?: 'left' | 'right';
}

function TableHeader({ children, align = 'left' }: TableHeaderProps) {
  return (
    <th
      scope="col"
      className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-[#718078] ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      {children}
    </th>
  );
}

interface PaymentRowProps {
  payment: AdminPaymentListItem;
}

function PaymentRow({ payment }: PaymentRowProps) {
  return (
    <tr className="border-b border-[#EEF1EF] last:border-b-0 hover:bg-[#FBFCFB]">
      <td className="px-4 py-4 align-top">
        <div className="min-w-[150px]">
          <p className="font-mono text-xs font-semibold text-[#263A31]">
            {payment.transactionId || '—'}
          </p>

          {payment.gatewayTransactionId && (
            <p className="mt-1 max-w-[180px] truncate font-mono text-[11px] text-[#8A9890]">
              {payment.gatewayTransactionId}
            </p>
          )}
        </div>
      </td>

      <td className="px-4 py-4 align-top">
        <Link
          href={`/orders/${payment.order._id}`}
          className="font-mono text-xs font-semibold text-[#1F5C45] transition hover:text-[#164536] hover:underline"
        >
          {payment.order.orderNumber}
        </Link>

        <p className="mt-1 text-[11px] text-[#8A9890]">{payment.order.paymentMethod}</p>
      </td>

      <td className="px-4 py-4 align-top">
        <div className="min-w-[180px]">
          <p className="text-sm font-medium text-[#263A31]">{payment.customer.name}</p>

          <p className="mt-0.5 max-w-[200px] truncate text-xs text-[#718078]">
            {payment.customer.email}
          </p>

          {payment.customer.phone && (
            <p className="mt-0.5 text-xs text-[#8A9890]">{payment.customer.phone}</p>
          )}
        </div>
      </td>

      <td className="px-4 py-4 align-top">
        <PaymentTypeLabel type={payment.paymentType} />
      </td>

      <td className="px-4 py-4 align-top">
        <GatewayLabel gateway={payment.gateway} />
      </td>

      <td className="px-4 py-4 align-top">
        <p className="whitespace-nowrap text-sm font-semibold text-[#263A31]">
          {formatAmount(payment.amount, payment.currency)}
        </p>
      </td>

      <td className="px-4 py-4 align-top">
        <PaymentStatusBadge status={payment.status} />
      </td>

      <td className="px-4 py-4 align-top">
        <p className="whitespace-nowrap text-xs text-[#52645A]">
          {payment.paidAt ? formatDateTime(payment.paidAt) : '—'}
        </p>
      </td>

      <td className="px-4 py-4 align-top text-right">
        <Link
          href={`/payments/${payment._id}`}
          aria-label={`View payment ${payment.transactionId || payment._id}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE5DF] bg-white text-[#52645A] transition hover:border-[#1F5C45] hover:bg-[#E8F1EC] hover:text-[#1F5C45]"
        >
          <Eye size={16} />
        </Link>
      </td>
    </tr>
  );
}

function PaymentTypeLabel({ type }: { type: AdminPaymentListItem['paymentType'] }) {
  return (
    <span className="whitespace-nowrap text-xs font-medium text-[#52645A]">
      {type === 'COD_ADVANCE' ? 'COD Advance' : 'Full Payment'}
    </span>
  );
}

function GatewayLabel({ gateway }: { gateway: AdminPaymentListItem['gateway'] }) {
  return (
    <span className="whitespace-nowrap text-xs font-semibold text-[#263A31]">
      {gateway === 'bkash' ? 'bKash' : 'SSLCOMMERZ'}
    </span>
  );
}

function formatAmount(amount: number, currency: string): string {
  return `${currency} ${amount.toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-BD', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
