"use client";

import Link from "next/link";
import { AlertCircle, Loader2 } from "lucide-react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { usePaymentDetails } from "@/features/payment/hooks/usePayment";
import PaymentResultCard from "@/features/payment/components/PaymentResultCard";

interface PaymentResultPageProps {
  expectedStatus: "paid" | "failed" | "cancelled";
}

function PaymentResultContent({ expectedStatus }: PaymentResultPageProps) {
  const searchParams = useSearchParams();

  const transactionId = searchParams.get("transactionId");

  const { payment, isLoading, isError, refetch } = usePaymentDetails(transactionId ?? undefined);

  /*
   * ============================================================
   * MISSING TRANSACTION ID
   * ============================================================
   */

  if (!transactionId) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={25} />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            Payment Information Not Found
          </h1>

          <p className="mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
            We could not find the transaction information for this payment.
          </p>

          <Link
            href="/order"
            className="mt-5 inline-flex rounded-xl text-[var(--color-primary)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--color-secondary)]"
          >
            View My Orders
          </Link>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (isLoading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="text-center">
          <Loader2 size={34} className="mx-auto animate-spin text-[var(--color-primary)]" />

          <p className="mt-4 text-sm text-[#7A8A80]">Loading payment details...</p>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  if (isError || !payment) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={25} />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            Unable to Load Payment
          </h1>

          <p className="mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
            Your payment may have been processed, but we could not load the payment details.
          </p>

          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl text-[var(--color-primary)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--color-secondary)]"
            >
              Try Again
            </button>

            <Link
              href="/order"
              className="rounded-xl border border-[#DDE5DF] bg-white px-5 py-3 text-sm font-medium text-[#334139] transition-colors hover:bg-[#F8FBF9]"
            >
              Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * STATUS VALIDATION
   * ============================================================
   *
   * The callback URL tells us which page the customer reached.
   * The backend payment status remains the source of truth.
   */

  if (payment.status !== expectedStatus) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4EEDF] text-[#9E7D4C]">
            <AlertCircle size={25} />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            Payment Status Updated
          </h1>

          <p className="mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
            The payment status has changed. Please check your order for the latest information.
          </p>

          <Link
            href="/order"
            className="mt-5 inline-flex rounded-xl text-[var(--color-primary)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--color-secondary)]"
          >
            View My Orders
          </Link>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * RESULT
   * ============================================================
   */

  return (
    <main className="mx-auto flex w-full max-w-6xl justify-center px-4 py-10 sm:px-6 lg:px-8">
      <PaymentResultCard payment={payment} />
    </main>
  );
}

export default function PaymentResultPage({ expectedStatus }: PaymentResultPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center px-4">
          <div className="text-center">
            <Loader2 size={34} className="mx-auto animate-spin text-[var(--color-primary)]" />

            <p className="mt-4 text-sm text-[#7A8A80]">Loading payment details...</p>
          </div>
        </main>
      }
    >
      <PaymentResultContent expectedStatus={expectedStatus} />
    </Suspense>
  );
}
