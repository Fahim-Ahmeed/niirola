"use client";

import { RecentOrder } from "@/store/api/userApi";

interface RecentOrderCardProps {
  order: RecentOrder | null;
  onViewOrder?: (orderId: string) => void;
}

/*
 * =====================================================
 * NIROOLA STATUS COLORS
 * =====================================================
 *
 * Primary       → #1F5C45
 * Dark Primary  → #174936
 * Secondary     → #64766A
 * Soft Green    → #E8F0EC
 * Soft Sage     → #F1F6F3
 */

const statusStyles: Record<RecentOrder["status"], string> = {
  pending: "bg-[#F5F1E8] text-[#8A7048]",
  confirmed: "bg-[#E8F0EC] text-[var(--color-primary)]",
  processing: "bg-[#EDF1EE] text-[#52665B]",
  shipped: "bg-[#EAF0EE] text-[#315E4C]",
  delivered: "bg-[#E3EEE8] text-[#174936]",
  cancelled: "bg-[#F7ECEB] text-[#9A4B46]",
};

export default function RecentOrderCard({ order, onViewOrder }: RecentOrderCardProps) {
  /*
   * =====================================================
   * EMPTY STATE
   * =====================================================
   */

  if (!order) {
    return (
      <section
        className="
          rounded-2xl
          border
          border-[#E5EAE6]
          bg-white
          p-5
        "
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--color-text)]">Recent Order</h2>
        </div>

        <div className="flex min-h-32 items-center justify-center">
          <p className="text-sm text-[#64766A]">You have not placed any orders yet.</p>
        </div>
      </section>
    );
  }

  const firstItem = order.items[0];

  const additionalItems = Math.max(order.items.length - 1, 0);

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(order.createdAt));

  /*
   * =====================================================
   * ESTIMATED DELIVERY
   * =====================================================
   */

  const estimatedDelivery = order.estimatedDelivery;

  const estimatedDeliveryText = estimatedDelivery
    ? estimatedDelivery.minDays === estimatedDelivery.maxDays
      ? `${estimatedDelivery.minDays} day`
      : `${estimatedDelivery.minDays}–${estimatedDelivery.maxDays} days`
    : "Not available";

  /*
   * =====================================================
   * ORDER CARD
   * =====================================================
   */

  return (
    <section
      className="
        rounded-2xl
        border
        border-[#E5EAE6]
        bg-white
        p-5
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text)]">Recent Order</h2>

          <p className="mt-1 text-sm text-[#64766A]">##{order.orderNumber}</p>
        </div>

        {/* Status */}

        <span
          className={`
            w-fit
            rounded-full
            px-3
            py-1
            text-xs
            font-medium
            capitalize
            ${statusStyles[order.status]}
          `}
        >
          {order.status}
        </span>
      </div>

      {/* =================================================
          ORDER ITEM
      ================================================= */}

      <div
        className="
          mt-5
          flex
          items-start
          justify-between
          gap-4
          border-t
          border-[#E5EAE6]
          pt-5
        "
      >
        <div className="min-w-0">
          <h3 className="truncate font-medium text-[var(--color-text)]">{firstItem?.name}</h3>

          <p className="mt-1 text-sm text-[#64766A]">SKU: {firstItem?.sku}</p>

          <p className="mt-1 text-sm text-[#64766A]">Quantity: {firstItem?.quantity}</p>

          {additionalItems > 0 && (
            <p className="mt-1 text-sm text-[#64766A]">
              +{additionalItems} more {additionalItems === 1 ? "item" : "items"}
            </p>
          )}
        </div>

        {/* Total */}

        <p className="shrink-0 font-semibold text-[var(--color-primary)]">
          ৳{order.totalAmount.toLocaleString("en-BD")}
        </p>
      </div>

      {/* =================================================
          ORDER INFORMATION
      ================================================= */}

      <div
        className="
          mt-5
          grid
          grid-cols-2
          gap-4
          border-t
          border-[#E5EAE6]
          pt-5
          sm:grid-cols-3
        "
      >
        {/* Order Date */}

        <div>
          <p className="text-xs text-[#7A8A80]">Order Date</p>

          <p className="mt-1 text-sm font-medium text-[#334139]">{formattedDate}</p>
        </div>

        {/* Items */}

        <div>
          <p className="text-xs text-[#7A8A80]">Items</p>

          <p className="mt-1 text-sm font-medium text-[#334139]">
            {order.items.reduce((total, item) => total + item.quantity, 0)}
          </p>
        </div>

        {/* Delivery */}

        <div>
          <p className="text-xs text-[#7A8A80]">Delivery</p>

          <p className="mt-1 text-sm font-medium text-[#334139]">
            ৳{order.deliveryCharge.toLocaleString("en-BD")}
          </p>
        </div>
      </div>

      {/* =================================================
          FOOTER
      ================================================= */}

      <div
        className="
          mt-5
          flex
          flex-col
          gap-3
          border-t
          border-[#E5EAE6]
          pt-5
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        {/* Estimated Delivery */}

        <div>
          <p className="text-xs text-[#7A8A80]">Estimated delivery</p>

          <p className="mt-1 text-sm font-medium text-[#334139]">{estimatedDeliveryText}</p>
        </div>

        {/* View Order */}

        <button
          type="button"
          onClick={() => onViewOrder?.(order._id)}
          className="
            cursor-pointer
            rounded-lg
            border
            border-[#C9D6CF]
            px-4
            py-2
            text-sm
            font-medium
            text-[var(--color-primary)]
            transition-all
            duration-200
            hover:border-[var(--color-primary)]
            hover:bg-[#F1F6F3]
          "
        >
          View Order
        </button>
      </div>
    </section>
  );
}
