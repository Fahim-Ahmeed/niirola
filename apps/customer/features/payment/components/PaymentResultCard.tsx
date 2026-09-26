"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock3, CreditCard, XCircle } from "lucide-react";

import type { PaymentDetails } from "../types/payment.types";

interface PaymentResultCardProps {
  payment: PaymentDetails;
}

const statusConfig = {
  paid: {
    title: "Payment Successful",
    description: "Your payment has been received successfully.",
    icon: CheckCircle2,
    iconWrapper: "bg-[#E8F1EC] text-[var(--color-primary)]",
    badge: "bg-[#E8F1EC] text-[var(--color-primary)]",
    label: "Paid",
  },

  failed: {
    title: "Payment Failed",
    description:
      "Your payment could not be completed. You can try the payment again from your order.",
    icon: XCircle,
    iconWrapper: "bg-[#FDF0EF] text-[#B44A43]",
    badge: "bg-[#FDF0EF] text-[#B44A43]",
    label: "Failed",
  },

  cancelled: {
    title: "Payment Cancelled",
    description: "The payment process was cancelled before it was completed.",
    icon: AlertCircle,
    iconWrapper: "bg-[#F4EEDF] text-[#9E7D4C]",
    badge: "bg-[#F4EEDF] text-[#9E7D4C]",
    label: "Cancelled",
  },

  pending: {
    title: "Payment Pending",
    description: "Your payment is still being processed. Please wait for confirmation.",
    icon: Clock3,
    iconWrapper: "bg-[#F4EEDF] text-[#9E7D4C]",
    badge: "bg-[#F4EEDF] text-[#9E7D4C]",
    label: "Pending",
  },

  refunded: {
    title: "Payment Refunded",
    description: "This payment has been refunded.",
    icon: CreditCard,
    iconWrapper: "bg-[#E8F1EC] text-[var(--color-primary)]",
    badge: "bg-[#E8F1EC] text-[var(--color-primary)]",
    label: "Refunded",
  },
} as const;

export default function PaymentResultCard({ payment }: PaymentResultCardProps) {
  const config = statusConfig[payment.status];

  const Icon = config.icon;

  const formattedAmount =
    payment.amount !== undefined
      ? new Intl.NumberFormat("en-BD", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(payment.amount)
      : "0.00";

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E8ECE8] bg-white shadow-sm">
      {/* Header */}
      <div className="px-6 py-8 text-center sm:px-8">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${config.iconWrapper}`}
        >
          <Icon size={30} />
        </div>

        <h1 className="mt-5 text-2xl font-semibold text-[var(--color-text)]">{config.title}</h1>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
          {config.description}
        </p>

        <div className="mt-4">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${config.badge}`}
          >
            {config.label}
          </span>
        </div>
      </div>

      {/* Payment Information */}
      <div className="border-t border-[#E8ECE8] bg-[#FAFCFB] px-6 py-6 sm:px-8">
        <h2 className="text-sm font-semibold text-[#334139]">Payment Information</h2>

        <div className="mt-4 divide-y divide-[#E8ECE8] rounded-xl border border-[#E8ECE8] bg-white">
          {/* Amount */}
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-sm text-[#7A8A80]">Amount</span>

            <span className="text-sm font-semibold text-[var(--color-text)]">
              ৳{formattedAmount}
            </span>
          </div>

          {/* Payment Method */}
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-sm text-[#7A8A80]">Payment Method</span>

            <span className="text-sm font-medium capitalize text-[#334139]">{payment.gateway}</span>
          </div>

          {/* Currency */}
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-sm text-[#7A8A80]">Currency</span>

            <span className="text-sm font-medium text-[#334139]">{payment.currency}</span>
          </div>

          {/* Transaction ID */}
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-sm text-[#7A8A80]">Transaction ID</span>

            <span className="max-w-[220px] break-all text-right text-xs font-medium text-[#334139]">
              {payment.transactionId}
            </span>
          </div>

          {/* Gateway Transaction ID */}
          {payment.gatewayTransactionId && (
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-sm text-[#7A8A80]">Gateway Transaction</span>

              <span className="max-w-[220px] break-all text-right text-xs font-medium text-[#334139]">
                {payment.gatewayTransactionId}
              </span>
            </div>
          )}

          {/* Paid At */}
          {payment.paidAt && (
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-sm text-[#7A8A80]">Paid At</span>

              <span className="text-right text-xs font-medium text-[#334139]">
                {new Date(payment.paidAt).toLocaleString("en-BD")}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 border-t border-[#E8ECE8] px-6 py-6 sm:flex-row sm:justify-center sm:px-8">
        <Link
          href="/order"
          className="inline-flex items-center justify-center rounded-xl text-[var(--color-primary)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--color-secondary)]"
        >
          View My Orders
        </Link>

        {(payment.status === "failed" || payment.status === "cancelled") && payment.orderId ? (
          <Link
            href={`/order/${payment.orderId}`}
            className="inline-flex items-center justify-center rounded-xl border border-[#DDE5DF] bg-white px-5 py-3 text-sm font-medium text-[#334139] transition-colors hover:bg-[#F8FBF9]"
          >
            Try Payment Again
          </Link>
        ) : (
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-[#DDE5DF] bg-white px-5 py-3 text-sm font-medium text-[#334139] transition-colors hover:bg-[#F8FBF9]"
          >
            Continue Shopping
          </Link>
        )}
      </div>
    </div>
  );
}
