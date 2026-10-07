"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, CreditCard, Package, XCircle } from "lucide-react";

import OrderTracking from "@/features/order/components/OrderTracking";
import { useCancelOrder, useOrder, useOrderTracking } from "@/features/order/hooks/useOrder";
import { useInitiatePayment } from "@/features/payment/hooks/usePayment";

import type {
  OrderStatus,
  PaymentStatus,
  PaymentTransactionStatus,
  PaymentMethod,
} from "@/features/order/types/order.types";

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

interface OrderDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

/*
 * ============================================================
 * STATUS HELPERS
 * ============================================================
 */

const getStatusClasses = (status: OrderStatus) => {
  switch (status) {
    case "pending":
      return "bg-[#FFF7E8] text-[#9A6A1F]";

    case "confirmed":
      return "bg-[#E8F1EC] text-[var(--color-primary)]";

    case "processing":
      return "bg-[#EEF4F1] text-[#376D57]";

    case "shipped":
      return "bg-[#F4EEDF] text-[#8A6A35]";

    case "out_for_delivery":
      return "bg-[#F6E9E7] text-[#B9827D]";

    case "delivered":
      return "bg-[#E8F1EC] text-[#24543E]";

    case "cancelled":
      return "bg-[#FDF0EF] text-[#B44A43]";

    default:
      return "bg-[#F3F6F4] text-[#6F8075]";
  }
};

const formatStatus = (status: OrderStatus | string) => {
  switch (status) {
    case "out_for_delivery":
      return "Out for Delivery";

    case "pending":
      return "Pending";

    case "confirmed":
      return "Confirmed";

    case "processing":
      return "Processing";

    case "shipped":
      return "Shipped";

    case "delivered":
      return "Delivered";

    case "cancelled":
      return "Cancelled";

    default:
      return "Order Status";
  }
};

/*
 * ============================================================
 * PAYMENT HELPERS
 * ============================================================
 */

const formatPaymentStatus = (status?: PaymentTransactionStatus | null) => {
  switch (status) {
    case "pending":
      return "Pending";

    case "paid":
      return "Paid";

    case "failed":
      return "Failed";

    case "cancelled":
      return "Cancelled";

    case "refunded":
      return "Refunded";

    default:
      return "Not available";
  }
};
const formatOrderPaymentStatus = (status: PaymentStatus) => {
  switch (status) {
    case "unpaid":
      return "Unpaid";

    case "partially_paid":
      return "Partially Paid";

    case "paid":
      return "Paid";

    case "failed":
      return "Payment Failed";

    case "refunded":
      return "Refunded";

    default:
      return "Unknown";
  }
};
const formatPaymentMethod = (paymentMethod: PaymentMethod) => {
  switch (paymentMethod) {
    case "COD":
      return "Cash on Delivery";

    case "SSLCOMMERZ":
      return "SSLCommerz";

    case "BKASH":
      return "bKash";

    default:
      return paymentMethod;
  }
};

/*
 * ============================================================
 * DATE HELPERS
 * ============================================================
 */

const parseValidDate = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value?: string | null) => {
  const date = parseValidDate(value);

  if (!date) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

/*
 * ============================================================
 * SHIPPING ZONE
 * ============================================================
 */

const formatShippingZone = (shippingZone: string) => {
  switch (shippingZone) {
    case "INSIDE_DHAKA":
      return "Inside Dhaka";

    case "DHAKA_SUBURBAN":
      return "Dhaka Suburban";

    case "OUTSIDE_DHAKA":
      return "Outside Dhaka";

    default:
      return shippingZone;
  }
};

/*
 * ============================================================
 * PAYMENT ELIGIBILITY
 * ============================================================
 *
 * Payment.status is the Payment transaction status.
 *
 * Order.paymentStatus is deliberately NOT used here because
 * payment initiation depends on the actual Payment transaction
 * state returned by getMyOrder().
 * ============================================================
 */

const canPayOrder = (
  order: {
    status: OrderStatus;
    paymentMethod: PaymentMethod;
    advanceAmount: number;
    paidAmount: number;
    totalAmount: number;
  },
  payment: {
    status: PaymentTransactionStatus;
  } | null
) => {
  /*
   * Only pending orders can initiate a new payment.
   */
  if (order.status !== "pending") {
    return false;
  }

  /*
   * A paid or currently pending transaction must not be
   * initiated again from the customer UI.
   */
  if (payment?.status === "paid" || payment?.status === "pending") {
    return false;
  }

  /*
   * Normal COD does not require online payment.
   *
   * COD with advance requires the configured advance amount.
   */
  if (order.paymentMethod === "COD") {
    return order.advanceAmount > 0 && order.paidAmount < order.advanceAmount;
  }

  /*
   * Full online payment.
   */
  return order.paidAmount < order.totalAmount;
};

/*
 * ============================================================
 * PAYMENT BUTTON LABEL
 * ============================================================
 */

const getPaymentButtonLabel = (paymentMethod: PaymentMethod) => {
  switch (paymentMethod) {
    case "COD":
      return "Pay Advance";

    case "SSLCOMMERZ":
      return "Pay Now";

    case "BKASH":
      return "Pay with bKash";

    default:
      return "Pay Now";
  }
};

/*
 * ============================================================
 * API ERROR MESSAGE
 * ============================================================
 */

const getPaymentErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    if (error.message === "PAYMENT_URL_NOT_FOUND") {
      return "Payment gateway URL was not received. Please try again.";
    }

    if (error.message) {
      return error.message;
    }
  }

  if (typeof error === "object" && error !== null) {
    const apiError = error as {
      data?: {
        message?: string;
        error?: string;
      };
      error?: string;
      message?: string;
    };

    if (apiError.data?.message) {
      return apiError.data.message;
    }

    if (apiError.data?.error) {
      return apiError.data.error;
    }

    if (apiError.error) {
      return apiError.error;
    }

    if (apiError.message) {
      return apiError.message;
    }
  }

  return "Unable to initiate payment. Please try again.";
};

/*
 * ============================================================
 * LOADING FALLBACK
 * ============================================================
 */

function OrderDetailsPageFallback() {
  return (
    <main
      className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8"
      aria-label="Loading order details"
      aria-busy="true"
    >
      <div className="animate-pulse space-y-6">
        <div className="h-5 w-32 rounded bg-[#E8ECE8]" />

        <div className="h-28 rounded-2xl bg-[#F3F6F4]" />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="h-64 rounded-2xl bg-[#F3F6F4] lg:col-span-2" />

          <div className="h-64 rounded-2xl bg-[#F3F6F4]" />
        </div>

        <div className="h-52 rounded-2xl bg-[#F3F6F4]" />

        <div className="h-64 rounded-2xl bg-[#F3F6F4]" />

        <div className="h-96 rounded-2xl bg-[#F3F6F4]" />
      </div>
    </main>
  );
}

/*
 * ============================================================
 * PAGE CONTENT
 * ============================================================
 */

function OrderDetailsPageContent({ orderId }: { orderId: string }) {
  const searchParams = useSearchParams();

  /*
   * ==========================================================
   * LOCAL STATE
   * ==========================================================
   */

  const [showCancelModal, setShowCancelModal] = useState(false);

  const [cancelSuccess, setCancelSuccess] = useState(false);

  const [cancelError, setCancelError] = useState(false);

  const [paymentErrorMessage, setPaymentErrorMessage] = useState("");

  /*
   * ==========================================================
   * ORDER CREATED SUCCESS
   * ==========================================================
   */

  const orderCreated = searchParams.get("created") === "true";

  /*
   * ==========================================================
   * ORDER
   * ==========================================================
   */

  const { order, payment, isLoading, isError, refetch } = useOrder(orderId);

  /*
   * ==========================================================
   * TRACKING
   * ==========================================================
   */

  const { tracking, isLoading: isTrackingLoading } = useOrderTracking(orderId);

  /*
   * ==========================================================
   * CANCEL ORDER
   * ==========================================================
   */

  const { cancelOrder, isCancelling } = useCancelOrder();

  /*
   * ==========================================================
   * PAYMENT
   * ==========================================================
   */

  const { initiatePayment, isLoading: isInitiating } = useInitiatePayment();

  /*
   * ==========================================================
   * CANCEL ORDER
   * ==========================================================
   */

  const handleCancelOrder = async () => {
    if (!order || order.status !== "pending") {
      setCancelError(true);
      return;
    }

    setCancelError(false);

    try {
      await cancelOrder(orderId);

      await refetch();

      setShowCancelModal(false);

      setCancelSuccess(true);
    } catch {
      setCancelError(true);
    }
  };

  /*
   * ==========================================================
   * PAY NOW
   * ==========================================================
   */

  const handlePayNow = async () => {
    setPaymentErrorMessage("");

    if (!order) {
      return;
    }

    /*
     * Client-side guard.
     *
     * Backend remains the source of truth.
     */
    if (order.status !== "pending") {
      setPaymentErrorMessage("This order is no longer available for payment.");
      return;
    }

    if (order.paymentMethod === "COD" && order.advanceAmount <= 0) {
      setPaymentErrorMessage("This order does not require an advance payment.");
      return;
    }

    if (payment?.status === "paid") {
      setPaymentErrorMessage("This payment has already been completed.");
      return;
    }

    if (payment?.status === "pending") {
      setPaymentErrorMessage("A payment is already in progress for this order.");
      return;
    }

    if (!canPayOrder(order, payment)) {
      setPaymentErrorMessage("There is no outstanding payment available for this order.");
      return;
    }

    try {
      const response = await initiatePayment({
        orderId: order._id,
      }).unwrap();

      if (!response.data?.paymentUrl) {
        throw new Error("PAYMENT_URL_NOT_FOUND");
      }

      /*
       * Full-page redirect to the payment gateway.
       */
      window.location.assign(response.data.paymentUrl);
    } catch (error: unknown) {
      setPaymentErrorMessage(getPaymentErrorMessage(error));
    }
  };

  /*
   * ==========================================================
   * LOADING
   * ==========================================================
   */

  if (isLoading) {
    return <OrderDetailsPageFallback />;
  }

  /*
   * ==========================================================
   * ERROR
   * ==========================================================
   */

  if (isError || !order) {
    return (
      <main className="flex min-h-[500px] items-center justify-center px-4">
        <div className="w-full max-w-md text-center" role="alert">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={25} aria-hidden="true" />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            Unable to load order
          </h1>

          <p className="mt-1 text-sm text-[#7A8A80]">
            The order could not be found or something went wrong.
          </p>

          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl bg-[var(--color-button)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#24543E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
            >
              Try Again
            </button>

            <Link
              href="/orders"
              className="rounded-xl border border-[#E8ECE8] bg-white px-5 py-3 text-center text-sm font-medium text-[#334139] transition-colors hover:bg-[#F8FBF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
            >
              Back to Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /*
   * ==========================================================
   * DERIVED PAYMENT STATE
   * ==========================================================
   */

  const shouldShowPayNow = canPayOrder(order, payment);

  const paymentInProgress = order.status === "pending" && payment?.status === "pending";

  /*
   * ==========================================================
   * MAIN
   * ==========================================================
   */

  return (
    <>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* ====================================================
            BACK
            ==================================================== */}

        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6F8075] transition-colors hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to Orders
        </Link>

        {/* ====================================================
            ORDER CREATED SUCCESS
            ==================================================== */}

        {orderCreated && (
          <div
            className="mt-6 flex items-start gap-3 rounded-2xl border border-[#CFE3D7] bg-[#E8F1EC] p-4"
            role="status"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[var(--color-primary)]">
              <CheckCircle2 size={19} strokeWidth={2} aria-hidden="true" />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#24543E]">Order placed successfully</p>

              <p className="mt-1 text-xs leading-5 text-[#6F8075]">
                Your order has been placed successfully. You can track your order status and manage
                payment from this page.
              </p>
            </div>
          </div>
        )}

        {/* ====================================================
            HEADER
            ==================================================== */}

        <div className="mt-6 rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EC] text-[var(--color-primary)]">
                <Package size={22} strokeWidth={1.8} aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-[#7A8A80]">
                  Order placed on {formatDate(order.createdAt)}
                </p>

                <h1 className="mt-1 break-all text-lg font-semibold text-[var(--color-text)] sm:text-xl">
                  Order #{order.orderNumber}
                </h1>
              </div>
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium ${getStatusClasses(
                order.status
              )}`}
            >
              {formatStatus(order.status)}
            </span>
          </div>
        </div>

        {/* ====================================================
            CANCEL SUCCESS
            ==================================================== */}

        {cancelSuccess && order.status === "cancelled" && (
          <div
            className="mt-6 flex items-start gap-3 rounded-2xl border border-[#CFE3D7] bg-[#E8F1EC] p-4"
            role="status"
          >
            <CheckCircle2
              size={20}
              className="mt-0.5 shrink-0 text-[var(--color-primary)]"
              aria-hidden="true"
            />

            <div>
              <p className="text-sm font-medium text-[#24543E]">Order cancelled successfully</p>

              <p className="mt-1 text-xs text-[#6F8075]">
                Your order has been cancelled successfully.
              </p>
            </div>
          </div>
        )}

        {/* ====================================================
            MAIN CONTENT
            ==================================================== */}

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* ==================================================
              ORDER ITEMS
              ================================================== */}

          <section className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6 lg:col-span-2">
            <h2 className="text-base font-semibold text-[var(--color-text)]">Order Items</h2>

            {order.items.length === 0 ? (
              <div className="mt-5 rounded-xl bg-[#F8FBF9] p-5 text-center">
                <Package size={21} className="mx-auto text-[#8A968F]" aria-hidden="true" />

                <p className="mt-2 text-sm text-[#7A8A80]">No order items are available.</p>
              </div>
            ) : (
              <div className="mt-5 divide-y divide-[#E8ECE8]">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.type}-${item.product ?? item.bundle ?? "item"}-${item.variant ?? "no-variant"}-${item.sku}-${index}`}
                    className="flex gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F8FBF9] text-[var(--color-primary)]">
                      <Package size={21} strokeWidth={1.7} aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#334139]">{item.name}</p>

                      <p className="mt-1 text-xs text-[#8A968F]">SKU: {item.sku}</p>

                      <p className="mt-2 text-xs text-[#7A8A80]">
                        ৳{item.price.toLocaleString("en-BD")} × {item.quantity}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-[#334139]">
                        ৳{(item.price * item.quantity).toLocaleString("en-BD")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ==================================================
              ORDER SUMMARY
              ================================================== */}

          <section className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
            <h2 className="text-base font-semibold text-[var(--color-text)]">Order Summary</h2>

            <div className="mt-5 space-y-3">
              {/* SUBTOTAL */}

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#7A8A80]">Subtotal</span>

                <span className="font-medium text-[#334139]">
                  ৳{order.subtotal.toLocaleString("en-BD")}
                </span>
              </div>

              {/* DISCOUNT */}

              {order.discountAmount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#7A8A80]">Discount</span>

                  <span className="font-medium text-[var(--color-primary)]">
                    -৳
                    {order.discountAmount.toLocaleString("en-BD")}
                  </span>
                </div>
              )}

              {/* DELIVERY */}

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#7A8A80]">Delivery</span>

                <span className="font-medium text-[#334139]">
                  ৳{order.customerShippingCharge.toLocaleString("en-BD")}
                </span>
              </div>

              {/* TOTAL */}

              <div className="border-t border-[#E8ECE8] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#334139]">Total</span>

                  <span className="text-lg font-semibold text-[var(--color-primary)]">
                    ৳{order.totalAmount.toLocaleString("en-BD")}
                  </span>
                </div>
              </div>
            </div>

            {/* =================================================
                PAYMENT SUMMARY
                ================================================= */}

            <div className="mt-6 rounded-xl bg-[#F8FBF9] p-4">
              <p className="text-xs text-[#7A8A80]">Payment Method</p>

              <p className="mt-1 text-sm font-medium text-[#334139]">
                {formatPaymentMethod(order.paymentMethod)}
              </p>

              <div className="mt-3 border-t border-[#E8ECE8] pt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#7A8A80]">Payment Status</span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      order.paymentStatus === "paid"
                        ? "bg-[#E8F1EC] text-[#24543E]"
                        : order.paymentStatus === "partially_paid"
                          ? "bg-[#FFF7E8] text-[#9A6A1F]"
                          : order.paymentStatus === "failed"
                            ? "bg-[#FDF0EF] text-[#B44A43]"
                            : order.paymentStatus === "refunded"
                              ? "bg-[#F6E9E7] text-[#9A5B56]"
                              : "bg-[#F3F6F4] text-[#6F8075]"
                    }`}
                  >
                    {formatOrderPaymentStatus(order.paymentStatus)}
                  </span>
                </div>
              </div>

              {/* COD / PAYMENT BREAKDOWN */}

              {order.paymentMethod === "COD" && (
                <div className="mt-3 space-y-2 border-t border-[#E8ECE8] pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#7A8A80]">Advance</span>

                    <span className="font-medium text-[#334139]">
                      ৳{order.advanceAmount.toLocaleString("en-BD")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#7A8A80]">Paid</span>

                    <span className="font-medium text-[var(--color-primary)]">
                      ৳{order.paidAmount.toLocaleString("en-BD")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#7A8A80]">Cash on Delivery</span>

                    <span className="font-semibold text-[#334139]">
                      ৳{order.codAmount.toLocaleString("en-BD")}
                    </span>
                  </div>
                </div>
              )}

              {payment?.gateway && (
                <p className="mt-2 text-xs capitalize text-[#8A968F]">Gateway: {payment.gateway}</p>
              )}
            </div>

            {/* =================================================
                PAYMENT ERROR
                ================================================= */}

            {paymentErrorMessage && (
              <div
                className="mt-4 rounded-xl border border-[#E8C9C6] bg-[#FDF0EF] p-4"
                role="alert"
              >
                <p className="text-sm font-medium text-[#B44A43]">Unable to initiate payment</p>

                <p className="mt-1 text-xs leading-5 text-[#8F514C]">{paymentErrorMessage}</p>
              </div>
            )}

            {/* =================================================
                PAYMENT COMPLETED
                ================================================= */}

            {payment?.status === "paid" && (
              <div
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#E8F1EC] px-5 py-3 text-sm font-medium text-[#24543E]"
                role="status"
              >
                <CheckCircle2 size={17} aria-hidden="true" />
                Payment Completed
              </div>
            )}

            {/* =================================================
                PAY NOW
                ================================================= */}

            {shouldShowPayNow && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={isInitiating || isCancelling}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-button)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#24543E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isInitiating ? (
                    <>
                      <span
                        className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                        aria-hidden="true"
                      />
                      Initiating Payment...
                    </>
                  ) : (
                    <>
                      <CreditCard size={17} aria-hidden="true" />
                      {getPaymentButtonLabel(order.paymentMethod)}
                    </>
                  )}
                </button>
              </div>
            )}

            {/* =================================================
                PAYMENT IN PROGRESS
                ================================================= */}

            {paymentInProgress && !isInitiating && (
              <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[#E8ECE8] bg-white px-5 py-3 text-sm font-medium text-[#6F8075]">
                <CreditCard size={17} aria-hidden="true" />
                Payment In Progress
              </div>
            )}
          </section>
        </div>

        {/* ====================================================
            SHIPPING ADDRESS
            ==================================================== */}

        <section className="mt-6 rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[var(--color-text)]">Shipping Address</h2>

          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#8A968F]">Name</p>

              <p className="mt-1 text-sm font-medium text-[#334139]">
                {order.shippingAddress.firstName} {order.shippingAddress.lastName}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#8A968F]">Phone</p>

              <p className="mt-1 text-sm font-medium text-[#334139]">
                {order.shippingAddress.phone}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#8A968F]">Email</p>

              <p className="mt-1 break-all text-sm font-medium text-[#334139]">
                {order.shippingAddress.email}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#8A968F]">Delivery Zone</p>

              <p className="mt-1 text-sm font-medium text-[#334139]">
                {formatShippingZone(order.shippingZone)}
              </p>
            </div>

            <div className="sm:col-span-2">
              <p className="text-xs text-[#8A968F]">Address</p>

              <p className="mt-1 text-sm leading-6 text-[#334139]">
                {order.shippingAddress.addressLine}

                {order.shippingAddress.areaName ? `, ${order.shippingAddress.areaName}` : ""}

                {order.shippingAddress.upazilaName ? `, ${order.shippingAddress.upazilaName}` : ""}

                {order.shippingAddress.districtName
                  ? `, ${order.shippingAddress.districtName}`
                  : ""}

                {order.shippingAddress.divisionName
                  ? `, ${order.shippingAddress.divisionName}`
                  : ""}

                {order.shippingAddress.postalCode ? ` - ${order.shippingAddress.postalCode}` : ""}
              </p>
            </div>
          </div>
        </section>

        {/* ====================================================
            DELIVERY INFORMATION
            ==================================================== */}

        <section className="mt-6 rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[var(--color-text)]">Delivery Information</h2>

          {isTrackingLoading ? (
            <div
              className="mt-4 grid gap-4 sm:grid-cols-2"
              aria-label="Loading delivery information"
              aria-busy="true"
            >
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="animate-pulse rounded-xl bg-[#F8FBF9] p-4">
                  <div className="h-3 w-28 rounded bg-[#E8ECE8]" />

                  <div className="mt-2 h-4 w-40 rounded bg-[#EEF2EF]" />
                </div>
              ))}
            </div>
          ) : tracking ? (
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {/* ORDER STATUS */}

              <div>
                <p className="text-xs text-[#8A968F]">Order Status</p>

                <p className="mt-1 text-sm font-medium text-[#334139]">
                  {formatStatus(tracking.status)}
                </p>
              </div>

              {/* CARRIER */}

              <div>
                <p className="text-xs text-[#8A968F]">Carrier</p>

                <p className="mt-1 text-sm font-medium text-[#334139]">
                  {tracking.carrier ?? "Not assigned yet"}
                </p>
              </div>

              {/* TRACKING NUMBER */}

              <div>
                <p className="text-xs text-[#8A968F]">Tracking Number</p>

                <p className="mt-1 break-all text-sm font-medium text-[#334139]">
                  {tracking.trackingNumber ?? "Not available yet"}
                </p>
              </div>

              {/* ESTIMATED DELIVERY */}

              <div>
                <p className="text-xs text-[#8A968F]">Estimated Delivery Date</p>

                <p className="mt-1 text-sm font-medium text-[#334139]">
                  {tracking.estimatedDeliveryDate
                    ? formatDate(tracking.estimatedDeliveryDate)
                    : "Not available yet"}
                </p>
              </div>

              {/* SHIPMENT NOT ASSIGNED */}

              {!tracking.trackingNumber && !tracking.carrier && !tracking.estimatedDeliveryDate && (
                <div className="rounded-xl bg-[#F8FBF9] p-4 sm:col-span-2">
                  <p className="text-sm font-medium text-[#334139]">Shipment not assigned yet.</p>

                  <p className="mt-1 text-xs leading-5 text-[#7A8A80]">
                    Tracking information and estimated delivery date will appear here once your
                    shipment is assigned.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-4 rounded-xl bg-[#F8FBF9] p-4">
              <p className="text-sm font-medium text-[#334139]">
                Delivery information is not available yet.
              </p>

              <p className="mt-1 text-xs leading-5 text-[#7A8A80]">
                Tracking information will appear here once the shipment is assigned and available.
              </p>
            </div>
          )}
        </section>

        {/* ====================================================
            DETAILED ORDER TRACKING
            ==================================================== */}

        <div className="mt-6">
          <OrderTracking orderId={orderId} />
        </div>

        {/* ====================================================
            CANCEL ORDER
            ==================================================== */}

        {order.status === "pending" && (
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              disabled={isCancelling || isInitiating}
              onClick={() => {
                setCancelError(false);
                setShowCancelModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8C9C6] bg-white px-5 py-3 text-sm font-medium text-[#B44A43] transition-colors hover:bg-[#FDF0EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B44A43] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <XCircle size={17} aria-hidden="true" />
              Cancel Order
            </button>
          </div>
        )}

        {/* ====================================================
            CANCEL ERROR
            ==================================================== */}

        {cancelError && (
          <div className="mt-4 flex justify-end" role="alert">
            <div className="rounded-xl border border-[#E8C9C6] bg-[#FDF0EF] px-4 py-3 text-sm text-[#B44A43]">
              Failed to cancel the order. Please try again.
            </div>
          </div>
        )}
      </main>

      {/* ======================================================
          CANCEL CONFIRMATION MODAL
          ====================================================== */}

      {showCancelModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            aria-describedby="cancel-order-description"
            className="w-full max-w-md rounded-2xl border border-[#E8ECE8] bg-white p-6 shadow-xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FDF0EF] text-[#B44A43]">
              <XCircle size={24} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <h2
              id="cancel-order-title"
              className="mt-5 text-lg font-semibold text-[var(--color-text)]"
            >
              Cancel this order?
            </h2>

            <p id="cancel-order-description" className="mt-2 text-sm leading-6 text-[#7A8A80]">
              Are you sure you want to cancel this order? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => {
                  setShowCancelModal(false);
                  setCancelError(false);
                }}
                className="rounded-xl border border-[#E8ECE8] bg-white px-5 py-3 text-sm font-medium text-[#6F8075] transition-colors hover:bg-[#F8FBF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Keep Order
              </button>

              <button
                type="button"
                disabled={isCancelling}
                onClick={handleCancelOrder}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B44A43] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#963D37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B44A43] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCancelling ? (
                  <>
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                      aria-hidden="true"
                    />
                    Cancelling...
                  </>
                ) : (
                  "Yes, Cancel Order"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/*
 * ============================================================
 * PAGE
 * ============================================================
 */

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const { id } = use(params);

  return (
    <Suspense fallback={<OrderDetailsPageFallback />}>
      <OrderDetailsPageContent orderId={id} />
    </Suspense>
  );
}
