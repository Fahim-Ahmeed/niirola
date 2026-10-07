"use client";

import { AlertCircle, CheckCircle2, Clock3, MapPin, Package, Truck } from "lucide-react";

import { useOrderTracking } from "@/features/order/hooks/useOrder";
import type { OrderStatus, TrackingHistoryItem } from "@/features/order/types/order.types";

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

interface OrderTrackingProps {
  orderId: string;
  compact?: boolean;
}

interface StatusConfig {
  label: string;
  description: string;
}

/*
 * ============================================================
 * STATUS CONFIG
 * ============================================================
 *
 * Customer-facing order statuses only.
 *
 * Shipment-specific statuses such as:
 * created, picked_up, in_transit, failed, returned
 * are intentionally not represented here.
 * ============================================================
 */

const statusConfig: Record<OrderStatus, StatusConfig> = {
  pending: {
    label: "Order Placed",
    description: "Your order has been placed and is awaiting confirmation.",
  },

  confirmed: {
    label: "Order Confirmed",
    description: "Your order has been confirmed and is being prepared.",
  },

  processing: {
    label: "Processing",
    description: "Your order is currently being prepared for shipment.",
  },

  shipped: {
    label: "Shipped",
    description: "Your order has been handed over to the delivery carrier.",
  },

  out_for_delivery: {
    label: "Out for Delivery",
    description: "Your order is on the way and should arrive soon.",
  },

  delivered: {
    label: "Delivered",
    description: "Your order has been successfully delivered.",
  },

  cancelled: {
    label: "Cancelled",
    description: "This order has been cancelled.",
  },
};

/*
 * ============================================================
 * CUSTOMER DELIVERY STATUS SEQUENCE
 * ============================================================
 */

const statusSequence: readonly OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
];

/*
 * ============================================================
 * STATUS TYPE GUARD
 * ============================================================
 *
 * Defensive protection in case API data is ever wider than
 * the current TypeScript contract.
 * ============================================================
 */

const isKnownOrderStatus = (value: string | null | undefined): value is OrderStatus => {
  return (
    value === "pending" ||
    value === "confirmed" ||
    value === "processing" ||
    value === "shipped" ||
    value === "out_for_delivery" ||
    value === "delivered" ||
    value === "cancelled"
  );
};

/*
 * ============================================================
 * SAFE STATUS CONFIG
 * ============================================================
 */

const getStatusConfig = (status: OrderStatus | string | null | undefined): StatusConfig => {
  if (isKnownOrderStatus(status)) {
    return statusConfig[status];
  }

  return {
    label: "Order Status",
    description: "The latest status for this order is currently unavailable.",
  };
};

/*
 * ============================================================
 * DATE FORMATTERS
 * ============================================================
 */

const parseValidDate = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDateTime = (value?: string | null) => {
  const date = parseValidDate(value);

  if (!date) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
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
 * SOURCE LABEL
 * ============================================================
 */

const getSourceLabel = (source: TrackingHistoryItem["source"] | string | null | undefined) => {
  switch (source) {
    case "SYSTEM":
      return "System";

    case "ADMIN":
      return "Updated by Niroola";

    case "CUSTOMER":
      return "Customer update";

    default:
      return "Order update";
  }
};

/*
 * ============================================================
 * STATUS INDEX
 * ============================================================
 */

const getStatusIndex = (status: OrderStatus) => {
  return statusSequence.indexOf(status);
};

/*
 * ============================================================
 * STATUS ICON
 * ============================================================
 */

const StatusIcon = ({
  status,
  active,
  completed,
}: {
  status: OrderStatus;
  active: boolean;
  completed: boolean;
}) => {
  if (completed) {
    return <CheckCircle2 size={18} strokeWidth={2} />;
  }

  if (active) {
    switch (status) {
      case "pending":
        return <Clock3 size={18} strokeWidth={1.9} />;

      case "confirmed":
        return <CheckCircle2 size={18} strokeWidth={1.9} />;

      case "processing":
        return <Package size={18} strokeWidth={1.9} />;

      case "shipped":
      case "out_for_delivery":
        return <Truck size={18} strokeWidth={1.9} />;

      case "delivered":
        return <MapPin size={18} strokeWidth={1.9} />;

      default:
        return <Clock3 size={18} strokeWidth={1.9} />;
    }
  }

  return <Clock3 size={17} strokeWidth={1.7} />;
};

/*
 * ============================================================
 * TRACKING COMPONENT
 * ============================================================
 */

export default function OrderTracking({ orderId, compact = false }: OrderTrackingProps) {
  const { tracking, isLoading, isFetching, isError, refetch } = useOrderTracking(orderId);

  /*
   * ==========================================================
   * INVALID ORDER ID
   * ==========================================================
   */

  if (!orderId) {
    return (
      <section
        className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={19} aria-hidden="true" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--color-text)]">Tracking unavailable</h2>

            <p className="mt-1 text-xs leading-5 text-[#7A8A80]">
              A valid order ID is required to load tracking information.
            </p>
          </div>
        </div>
      </section>
    );
  }

  /*
   * ==========================================================
   * LOADING
   * ==========================================================
   */

  if (isLoading) {
    return (
      <section
        className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6"
        aria-label="Loading order tracking"
        aria-busy="true"
      >
        <div className="animate-pulse">
          <div className="h-5 w-36 rounded bg-[#E8ECE8]" />

          <div className="mt-6 space-y-5">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex gap-4">
                <div className="h-10 w-10 shrink-0 rounded-full bg-[#E8ECE8]" />

                <div className="flex-1 space-y-2">
                  <div className="h-3 w-28 rounded bg-[#E8ECE8]" />
                  <div className="h-3 w-48 rounded bg-[#F3F6F4]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  /*
   * ==========================================================
   * ERROR
   * ==========================================================
   */

  if (isError || !tracking) {
    return (
      <section
        className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF0EF] text-[#B44A43]">
            <AlertCircle size={19} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-[var(--color-text)]">
              Unable to load tracking
            </h2>

            <p className="mt-1 text-xs leading-5 text-[#7A8A80]">
              We couldn&apos;t load the latest tracking information for this order.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-[var(--color-button)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#24543E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  /*
   * ==========================================================
   * CURRENT STATUS
   * ==========================================================
   */

  const currentStatus: OrderStatus = isKnownOrderStatus(tracking.status)
    ? tracking.status
    : "pending";

  const currentStatusConfig = getStatusConfig(tracking.status);

  const currentStatusIndex = getStatusIndex(currentStatus);

  const isCancelled = currentStatus === "cancelled";

  /*
   * ==========================================================
   * SHIPMENT INFORMATION
   * ==========================================================
   *
   * Shipment data can be partially available.
   *
   * Example:
   * tracking number exists but estimated delivery is not
   * available yet.
   * ==========================================================
   */

  const hasTrackingNumber = Boolean(tracking.trackingNumber?.trim());

  const hasCarrier = Boolean(tracking.carrier?.trim());

  const hasEstimatedDelivery = Boolean(tracking.estimatedDeliveryDate);

  const hasShipmentInfo = hasTrackingNumber || hasCarrier || hasEstimatedDelivery;

  /*
   * ==========================================================
   * TRACKING HISTORY
   * ==========================================================
   *
   * Backend already filters customer-visible history.
   *
   * We defensively:
   * - clone the array
   * - remove invalid dates from chronological sorting
   * - preserve records with missing timestamps
   *
   * No permission filtering is performed here.
   * ==========================================================
   */

  const trackingHistory = [...(tracking.trackingHistory ?? [])].sort((a, b) => {
    const first = parseValidDate(a.timestamp)?.getTime();
    const second = parseValidDate(b.timestamp)?.getTime();

    if (first === undefined && second === undefined) {
      return 0;
    }

    if (first === undefined) {
      return 1;
    }

    if (second === undefined) {
      return -1;
    }

    return first - second;
  });

  /*
   * ==========================================================
   * COMPACT MODE
   * ==========================================================
   */

  if (compact) {
    return (
      <section className="rounded-xl border border-[#E8ECE8] bg-[#F8FBF9] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[#8A968F]">Current Status</p>

            <p
              className={`mt-1 text-sm font-semibold ${
                isCancelled ? "text-[#B44A43]" : "text-[#334139]"
              }`}
            >
              {currentStatusConfig.label}
            </p>
          </div>

          {isFetching && !isLoading && (
            <span
              className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#CFE3D7] border-t-[var(--color-primary)]"
              aria-label="Updating tracking"
            />
          )}
        </div>

        {hasEstimatedDelivery && !isCancelled && (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#6F8075]">
            <MapPin size={14} aria-hidden="true" />

            <span>
              Estimated delivery:{" "}
              <span className="font-medium text-[#334139]">
                {formatDate(tracking.estimatedDeliveryDate)}
              </span>
            </span>
          </div>
        )}

        {!hasShipmentInfo && !isCancelled && (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#8A968F]">
            <Truck size={14} aria-hidden="true" />

            <span>Shipment not assigned yet.</span>
          </div>
        )}
      </section>
    );
  }

  /*
   * ==========================================================
   * FULL TRACKING
   * ==========================================================
   */

  return (
    <section className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6">
      {/* ======================================================
          HEADER
          ====================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Truck size={19} className="text-[var(--color-primary)]" aria-hidden="true" />

            <h2 className="text-base font-semibold text-[var(--color-text)]">Order Tracking</h2>
          </div>

          <p className="mt-1 text-xs leading-5 text-[#7A8A80]">
            Follow the latest progress of your order.
          </p>
        </div>

        {isFetching && !isLoading && (
          <div className="flex items-center gap-2 text-xs text-[#7A8A80]" aria-live="polite">
            <span
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#CFE3D7] border-t-[var(--color-primary)]"
              aria-hidden="true"
            />
            Updating...
          </div>
        )}
      </div>

      {/* ======================================================
          CURRENT STATUS
          ====================================================== */}

      <div
        className={`mt-6 rounded-xl p-4 ${
          isCancelled
            ? "border border-[#E8C9C6] bg-[#FDF0EF]"
            : "border border-[#CFE3D7] bg-[#E8F1EC]"
        }`}
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              isCancelled ? "bg-white text-[#B44A43]" : "bg-white text-[var(--color-primary)]"
            }`}
          >
            {isCancelled ? (
              <AlertCircle size={19} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={19} aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p
              className={`text-xs font-medium ${
                isCancelled ? "text-[#B44A43]" : "text-[var(--color-primary)]"
              }`}
            >
              Current Status
            </p>

            <h3
              className={`mt-1 text-sm font-semibold ${
                isCancelled ? "text-[#963D37]" : "text-[#24543E]"
              }`}
            >
              {currentStatusConfig.label}
            </h3>

            <p
              className={`mt-1 text-xs leading-5 ${
                isCancelled ? "text-[#8F514C]" : "text-[#6F8075]"
              }`}
            >
              {currentStatusConfig.description}
            </p>
          </div>
        </div>
      </div>

      {/* ======================================================
          SHIPMENT NOT ASSIGNED
          ====================================================== */}

      {!isCancelled && !hasShipmentInfo && (
        <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#F8FBF9] p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#6F8075]">
            <Truck size={17} aria-hidden="true" />
          </div>

          <div>
            <p className="text-sm font-medium text-[#334139]">Shipment not assigned yet</p>

            <p className="mt-1 text-xs leading-5 text-[#7A8A80]">
              Tracking number and carrier information will appear here once the shipment is
              assigned.
            </p>
          </div>
        </div>
      )}

      {/* ======================================================
          DELIVERY DETAILS
          ====================================================== */}

      {!isCancelled && hasShipmentInfo && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {/* TRACKING NUMBER */}

          <div className="rounded-xl bg-[#F8FBF9] p-4">
            <p className="text-[11px] text-[#8A968F]">Tracking Number</p>

            <p className="mt-1 break-all text-sm font-medium text-[#334139]">
              {hasTrackingNumber ? tracking.trackingNumber : "Not available yet"}
            </p>
          </div>

          {/* CARRIER */}

          <div className="rounded-xl bg-[#F8FBF9] p-4">
            <p className="text-[11px] text-[#8A968F]">Carrier</p>

            <p className="mt-1 text-sm font-medium text-[#334139]">
              {hasCarrier ? tracking.carrier : "Not assigned yet"}
            </p>
          </div>

          {/* ESTIMATED DELIVERY */}

          <div className="rounded-xl bg-[#F8FBF9] p-4">
            <p className="text-[11px] text-[#8A968F]">Estimated Delivery</p>

            <p className="mt-1 text-sm font-medium text-[#334139]">
              {hasEstimatedDelivery
                ? formatDate(tracking.estimatedDeliveryDate)
                : "Not available yet"}
            </p>
          </div>
        </div>
      )}

      {/* ======================================================
          DELIVERY PROGRESS
          ====================================================== */}

      {!isCancelled && currentStatusIndex >= 0 && (
        <div className="mt-7">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#334139]">Delivery Progress</h3>

            <span className="text-xs text-[#7A8A80]">{currentStatusConfig.label}</span>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="min-w-[650px]">
              <div className="relative">
                {/* CONNECTING LINE */}

                <div className="absolute left-[8.33%] right-[8.33%] top-5 h-0.5 bg-[#E8ECE8]" />

                {currentStatusIndex > 0 && (
                  <div
                    className="absolute left-[8.33%] top-5 h-0.5 bg-[var(--color-primary)] transition-all duration-500"
                    style={{
                      width: `${(
                        (currentStatusIndex / (statusSequence.length - 1)) *
                        91.67
                      ).toFixed(2)}%`,
                    }}
                  />
                )}

                <div className="relative grid grid-cols-6 gap-2">
                  {statusSequence.map((status) => {
                    const index = getStatusIndex(status);

                    const completed = currentStatusIndex > index;

                    const active = currentStatus === status;

                    return (
                      <div key={status} className="flex flex-col items-center text-center">
                        <div
                          className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white ${
                            completed
                              ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                              : active
                                ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                                : "border-[#D9E1DC] text-[#9AA69F]"
                          }`}
                        >
                          <StatusIcon status={status} active={active} completed={completed} />
                        </div>

                        <p
                          className={`mt-3 text-xs font-medium ${
                            active || completed ? "text-[#334139]" : "text-[#8A968F]"
                          }`}
                        >
                          {statusConfig[status].label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          TRACKING HISTORY
          ====================================================== */}

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#334139]">Tracking History</h3>

          <span className="text-xs text-[#8A968F]">
            {trackingHistory.length} update
            {trackingHistory.length !== 1 ? "s" : ""}
          </span>
        </div>

        {trackingHistory.length === 0 ? (
          <div className="mt-4 rounded-xl bg-[#F8FBF9] p-4 text-center">
            <Clock3 size={20} className="mx-auto text-[#8A968F]" aria-hidden="true" />

            <p className="mt-2 text-xs text-[#7A8A80]">No tracking updates are available yet.</p>
          </div>
        ) : (
          <div className="mt-5">
            {trackingHistory.map((history, index) => {
              const isLatest = index === trackingHistory.length - 1;

              const historyStatus = isKnownOrderStatus(history.status) ? history.status : null;

              const historyStatusConfig = getStatusConfig(history.status);

              return (
                <div
                  key={`${history.timestamp}-${history.status}-${index}`}
                  className="relative flex gap-4"
                >
                  {/* TIMELINE */}

                  <div className="flex w-6 shrink-0 flex-col items-center">
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        isLatest
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-[#E8F1EC] text-[var(--color-primary)]"
                      }`}
                    >
                      {isLatest ? (
                        <CheckCircle2 size={14} aria-hidden="true" />
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />
                      )}
                    </div>

                    {index < trackingHistory.length - 1 && (
                      <div className="w-px flex-1 bg-[#D9E1DC]" />
                    )}
                  </div>

                  {/* CONTENT */}

                  <div
                    className={`min-w-0 flex-1 ${
                      index < trackingHistory.length - 1 ? "pb-6" : "pb-1"
                    }`}
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                      <div>
                        <p className="text-sm font-medium text-[#334139]">
                          {historyStatus ? historyStatusConfig.label : "Order Status Updated"}
                        </p>

                        <p className="mt-0.5 text-xs text-[#8A968F]">
                          {getSourceLabel(history.source)}
                        </p>
                      </div>

                      <time
                        dateTime={parseValidDate(history.timestamp) ? history.timestamp : undefined}
                        className="shrink-0 text-xs text-[#8A968F]"
                      >
                        {formatDateTime(history.timestamp)}
                      </time>
                    </div>

                    {history.note && (
                      <p className="mt-2 text-xs leading-5 text-[#6F8075]">{history.note}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ======================================================
          ORDER CREATED
          ====================================================== */}

      <div className="mt-6 border-t border-[#E8ECE8] pt-4">
        <p className="text-xs text-[#8A968F]">
          Order placed on{" "}
          <span className="font-medium text-[#6F8075]">{formatDate(tracking.createdAt)}</span>
        </p>
      </div>
    </section>
  );
}
