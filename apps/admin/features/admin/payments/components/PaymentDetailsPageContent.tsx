'use client';

import Link from 'next/link';
import { ArrowLeft, CreditCard } from 'lucide-react';

import PaymentStatusBadge from './PaymentStatusBadge';

import { useGetAdminPaymentByIdQuery } from '../api/paymentApi';

interface PaymentDetailsPageContentProps {
  paymentId: string;
}

export default function PaymentDetailsPageContent({ paymentId }: PaymentDetailsPageContentProps) {
  const { data: payment, isLoading, isError, refetch } = useGetAdminPaymentByIdQuery(paymentId);

  if (isLoading) {
    return (
      <div className="space-y-5">
        <DetailsHeader />

        <div className="rounded-2xl border border-[#E1E7E2] bg-white p-10 text-center shadow-sm">
          <p className="text-sm text-[#52645A]">Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (isError || !payment) {
    return (
      <div className="space-y-5">
        <DetailsHeader />

        <div className="rounded-2xl border border-[#E1E7E2] bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-medium text-red-600">Failed to load payment details.</p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#164536]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <DetailsHeader transactionId={payment.transactionId} status={payment.status} />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <PaymentOverview payment={payment} />

          <OrderInformation payment={payment} />
        </div>

        <div className="space-y-5">
          <CustomerInformation payment={payment} />

          <PaymentMetadata payment={payment} />
        </div>
      </div>
    </div>
  );
}

interface DetailsHeaderProps {
  transactionId?: string;
  status?: Parameters<typeof PaymentStatusBadge>[0]['status'];
}

function DetailsHeader({ transactionId, status }: DetailsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <Link
          href="/payments"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52645A] transition hover:text-[#1F5C45]"
        >
          <ArrowLeft size={14} />
          Back to Payments
        </Link>

        <div className="mt-3 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
            <CreditCard size={18} />
          </div>

          <div>
            <h1 className="text-xl font-semibold text-[#263A31]">Payment Details</h1>

            {transactionId && (
              <p className="mt-0.5 font-mono text-xs text-[#8A9890]">{transactionId}</p>
            )}
          </div>
        </div>
      </div>

      {status && <PaymentStatusBadge status={status} />}
    </div>
  );
}

function PaymentOverview({
  payment,
}: {
  payment: NonNullable<ReturnType<typeof useGetAdminPaymentByIdQuery>['data']>;
}) {
  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <SectionHeader title="Payment Information" />

      <div className="grid grid-cols-1 gap-x-6 gap-y-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
        <InfoItem label="Amount" value={formatAmount(payment.amount, payment.currency)} emphasize />

        <InfoItem
          label="Payment Type"
          value={payment.paymentType === 'COD_ADVANCE' ? 'COD Advance' : 'Full Payment'}
        />

        <InfoItem label="Gateway" value={payment.gateway === 'bkash' ? 'bKash' : 'SSLCOMMERZ'} />

        <InfoItem label="Transaction ID" value={payment.transactionId || '—'} mono />

        <InfoItem label="Gateway Transaction ID" value={payment.gatewayTransactionId || '—'} mono />

        <InfoItem label="Currency" value={payment.currency} />

        <InfoItem label="Initiated At" value={formatDateTime(payment.initiatedAt)} />

        <InfoItem label="Paid At" value={payment.paidAt ? formatDateTime(payment.paidAt) : '—'} />
      </div>
    </section>
  );
}

function OrderInformation({
  payment,
}: {
  payment: NonNullable<ReturnType<typeof useGetAdminPaymentByIdQuery>['data']>;
}) {
  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <SectionHeader title="Order Information" />

      <div className="grid grid-cols-1 gap-x-6 gap-y-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8A9890]">
            Order Number
          </p>

          <Link
            href={`/orders/${payment.order._id}`}
            className="mt-1 inline-block font-mono text-sm font-semibold text-[#1F5C45] hover:underline"
          >
            {payment.order.orderNumber}
          </Link>
        </div>

        <InfoItem label="Order Status" value={formatLabel(payment.order.status)} />

        <InfoItem label="Payment Method" value={formatLabel(payment.order.paymentMethod)} />

        <InfoItem label="Order Payment Status" value={formatLabel(payment.order.paymentStatus)} />

        <InfoItem
          label="Order Total"
          value={formatAmount(payment.order.totalAmount, payment.currency)}
          emphasize
        />

        <InfoItem
          label="Paid Amount"
          value={formatAmount(payment.order.paidAmount, payment.currency)}
        />

        <InfoItem
          label="COD Amount"
          value={formatAmount(payment.order.codAmount, payment.currency)}
        />
      </div>
    </section>
  );
}

function CustomerInformation({
  payment,
}: {
  payment: NonNullable<ReturnType<typeof useGetAdminPaymentByIdQuery>['data']>;
}) {
  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <SectionHeader title="Customer" />

      <div className="space-y-4 p-5">
        <InfoItem label="Name" value={payment.customer.name} />

        <InfoItem label="Email" value={payment.customer.email} />

        <InfoItem label="Phone" value={payment.customer.phone || '—'} />
      </div>
    </section>
  );
}

function PaymentMetadata({
  payment,
}: {
  payment: NonNullable<ReturnType<typeof useGetAdminPaymentByIdQuery>['data']>;
}) {
  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <SectionHeader title="Metadata" />

      <div className="space-y-4 p-5">
        <InfoItem label="Payment ID" value={payment._id} mono />

        <InfoItem label="Created At" value={formatDateTime(payment.createdAt)} />

        <InfoItem label="Updated At" value={formatDateTime(payment.updatedAt)} />
      </div>
    </section>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="border-b border-[#E8EDEA] px-5 py-4">
      <h2 className="text-sm font-semibold text-[#263A31]">{title}</h2>
    </div>
  );
}

interface InfoItemProps {
  label: string;
  value: string;
  mono?: boolean;
  emphasize?: boolean;
}

function InfoItem({ label, value, mono = false, emphasize = false }: InfoItemProps) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8A9890]">{label}</p>

      <p
        className={`mt-1 break-words ${mono ? 'font-mono' : ''} ${
          emphasize ? 'text-sm font-semibold text-[#263A31]' : 'text-sm text-[#52645A]'
        }`}
      >
        {value}
      </p>
    </div>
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

function formatLabel(value?: string): string {
  if (!value) {
    return '—';
  }

  return value.replace(/_/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());
}
