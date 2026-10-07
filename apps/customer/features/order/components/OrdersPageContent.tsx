"use client";

import Link from "next/link";
import { AlertCircle, ChevronLeft, ChevronRight, Package, ShoppingBag } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useOrders } from "@/features/order/hooks/useOrder";
import type { OrderStatus } from "@/features/order/types/order.types";

/*
 * ============================================================
 * STATUS OPTIONS
 * ============================================================
 */

const statusOptions: Array<{
  label: string;
  value: OrderStatus | "all";
}> = [
  { label: "All Orders", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Out for Delivery", value: "out_for_delivery" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

/*
 * ============================================================
 * STATUS VALIDATION
 * ============================================================
 */

const isValidStatus = (value: string | null): value is OrderStatus => {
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
 * STATUS STYLES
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

/*
 * ============================================================
 * FORMAT STATUS
 * ============================================================
 */

const formatStatus = (status: OrderStatus) => {
  if (status === "out_for_delivery") {
    return "Out for Delivery";
  }

  return status.charAt(0).toUpperCase() + status.slice(1);
};

/*
 * ============================================================
 * FORMAT DATE
 * ============================================================
 */

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

/*
 * ============================================================
 * EMPTY STATE
 * ============================================================
 */

const getEmptyStateContent = (status: OrderStatus | "all") => {
  switch (status) {
    case "pending":
      return {
        title: "No Pending Orders",
        description: "You don't have any pending orders right now.",
      };

    case "confirmed":
      return {
        title: "No Confirmed Orders",
        description: "You don't have any confirmed orders right now.",
      };

    case "processing":
      return {
        title: "No Processing Orders",
        description: "You don't have any orders currently being processed.",
      };

    case "shipped":
      return {
        title: "No Shipped Orders",
        description: "You don't have any orders that have been shipped yet.",
      };

    case "out_for_delivery":
      return {
        title: "No Orders Out for Delivery",
        description: "You don't have any orders currently out for delivery.",
      };

    case "delivered":
      return {
        title: "No Delivered Orders",
        description: "You don't have any delivered orders yet.",
      };

    case "cancelled":
      return {
        title: "No Cancelled Orders",
        description: "You don't have any cancelled orders.",
      };

    default:
      return {
        title: "No Orders Yet",
        description: "You haven't placed any orders yet.",
      };
  }
};

/*
 * ============================================================
 * ORDERS PAGE
 * ============================================================
 */

export default function OrdersPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /*
   * ==========================================================
   * URL STATUS
   * ==========================================================
   */

  const urlStatus = searchParams.get("status");

  const status: OrderStatus | "all" = isValidStatus(urlStatus) ? urlStatus : "all";

  /*
   * ==========================================================
   * URL PAGE
   * ==========================================================
   *
   * Pagination is URL-driven.
   *
   * Examples:
   * /orders
   * /orders?page=2
   * /orders?status=delivered
   * /orders?status=delivered&page=2
   * ==========================================================
   */

  const pageParam = searchParams.get("page");
  const parsedPage = Number(pageParam);

  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  /*
   * ==========================================================
   * ORDERS QUERY
   * ==========================================================
   */

  const { orders, pagination, isLoading, isError, refetch } = useOrders({
    page,
    limit: 10,
    ...(status !== "all" ? { status } : {}),
  });

  /*
   * ==========================================================
   * STATUS CHANGE
   * ==========================================================
   *
   * Changing a filter always starts from page 1.
   * ==========================================================
   */

  const handleStatusChange = (value: OrderStatus | "all") => {
    if (value === status) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());

    if (value === "all") {
      params.delete("status");
    } else {
      params.set("status", value);
    }

    // A new filter always starts from page 1.
    params.delete("page");

    const queryString = params.toString();

    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  };

  /*
   * ==========================================================
   * PAGE CHANGE
   * ==========================================================
   */

  const handlePageChange = (nextPage: number) => {
    if (!pagination) {
      return;
    }

    if (nextPage < 1 || nextPage > pagination.totalPages) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());

    if (nextPage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(nextPage));
    }

    const queryString = params.toString();

    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  };

  /*
   * ==========================================================
   * EMPTY STATE
   * ==========================================================
   */

  const emptyState = getEmptyStateContent(status);

  /*
   * ==========================================================
   * MAIN
   * ==========================================================
   */

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ======================================================
          HEADER
          ====================================================== */}

      <div className="mb-7">
        <h1 className="text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">My Orders</h1>

        <p className="mt-1 text-sm text-[#7A8A80]">View and track your orders.</p>
      </div>

      {/* ======================================================
          STATUS FILTER
          ====================================================== */}

      <div className="mb-6 overflow-x-auto">
        <div className="flex min-w-max gap-2" role="tablist" aria-label="Filter orders by status">
          {statusOptions.map((option) => {
            const isActive = status === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleStatusChange(option.value)}
                className={`
                  cursor-pointer
                  rounded-xl
                  px-4
                  py-2.5
                  text-sm
                  font-medium
                  transition-colors
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[var(--color-primary)]
                  focus-visible:ring-offset-2
                  ${
                    isActive
                      ? "bg-[var(--color-button)] text-white"
                      : "border border-[#E8ECE8] bg-white text-[#6F8075] hover:bg-[#F8FBF9] hover:text-[var(--color-primary)]"
                  }
                `}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ======================================================
          LOADING
          ====================================================== */}

      {isLoading && (
        <div className="animate-pulse space-y-4" aria-label="Loading orders" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-44 rounded-2xl border border-[#E8ECE8] bg-[#F8FBF9]" />
          ))}
        </div>
      )}

      {/* ======================================================
          ERROR
          ====================================================== */}

      {!isLoading && isError && (
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDF0EF] text-[#B44A43]">
              <AlertCircle size={25} aria-hidden="true" />
            </div>

            <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
              Unable to load orders
            </h2>

            <p className="mt-1 text-sm text-[#7A8A80]">
              Something went wrong while loading your orders.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 cursor-pointer rounded-xl bg-[var(--color-button)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#24543E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* ======================================================
          EMPTY STATE
          ====================================================== */}

      {!isLoading && !isError && orders.length === 0 && (
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F1EC] text-[var(--color-primary)]">
              <ShoppingBag size={28} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-[var(--color-text)]">
              {emptyState.title}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
              {emptyState.description}
            </p>

            {status === "all" ? (
              <Link
                href="/shop"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#24543E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
              >
                <ShoppingBag size={17} aria-hidden="true" />
                Start Shopping
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => handleStatusChange("all")}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#D4DCD6] bg-white px-5 py-3 text-sm font-medium text-[#55655B] transition-colors hover:bg-[#F5F7F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
              >
                <ChevronLeft size={17} aria-hidden="true" />
                View All Orders
              </button>
            )}
          </div>
        </div>
      )}

      {/* ======================================================
          ORDER LIST
          ====================================================== */}

      {!isLoading && !isError && orders.length > 0 && (
        <>
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order._id}
                className="rounded-2xl border border-[#E8ECE8] bg-white p-5 sm:p-6"
              >
                {/* ==================================================
                    ORDER HEADER
                    ================================================== */}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EC] text-[var(--color-primary)]">
                      <Package size={20} strokeWidth={1.8} aria-hidden="true" />
                    </div>

                    <div>
                      <p
                        className="text-sm font-semibold text-[#334139]"
                        title={`Order ID: ${order._id}`}
                      >
                        Order #{order.orderNumber}
                      </p>

                      <p className="mt-1 text-xs text-[#7A8A80]">{formatDate(order.createdAt)}</p>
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

                {/* ==================================================
                    DIVIDER
                    ================================================== */}

                <div className="my-5 border-t border-[#E8ECE8]" />

                {/* ==================================================
                    ORDER INFO
                    ================================================== */}

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-[#8A968F]">Items</p>

                    <p className="mt-1 text-sm font-medium text-[#334139]">
                      {order.items.reduce((total, item) => total + item.quantity, 0)} item(s)
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#8A968F]">Delivery</p>

                    <p className="mt-1 text-sm font-medium text-[#334139]">
                      ৳{order.customerShippingCharge.toLocaleString("en-BD")}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#8A968F]">Total</p>

                    <p className="mt-1 text-sm font-semibold text-[var(--color-primary)]">
                      ৳{order.totalAmount.toLocaleString("en-BD")}
                    </p>
                  </div>
                </div>

                {/* ==================================================
                    ITEMS PREVIEW
                    ================================================== */}

                <div className="mt-5 rounded-xl bg-[#F8FBF9] p-4">
                  <p className="text-xs font-medium text-[#6F8075]">Order items</p>

                  <div className="mt-2 space-y-1">
                    {order.items.slice(0, 3).map((item, index) => (
                      <div
                        key={`${item.type}-${item.variant ?? item.bundle ?? item.sku}-${index}`}
                        className="flex items-center justify-between gap-4 text-sm"
                      >
                        <span className="min-w-0 truncate text-[#334139]">{item.name}</span>

                        <span className="shrink-0 text-xs text-[#7A8A80]">× {item.quantity}</span>
                      </div>
                    ))}

                    {order.items.length > 3 && (
                      <p className="pt-1 text-xs text-[#7A8A80]">
                        + {order.items.length - 3} more item(s)
                      </p>
                    )}
                  </div>
                </div>

                {/* ==================================================
                    ACTION
                    ================================================== */}

                <div className="mt-5 flex justify-end">
                  <Link
                    href={`/orders/${order._id}`}
                    className="inline-flex items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#24543E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* ====================================================
              PAGINATION
              ==================================================== */}

          {pagination && pagination.totalPages > 1 && (
            <nav
              className="mt-7 flex items-center justify-between border-t border-[#E8ECE8] pt-5"
              aria-label="Orders pagination"
            >
              <p className="text-xs text-[#7A8A80]">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1 || isLoading}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  aria-label="Previous page"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E8ECE8] bg-white text-[#6F8075] transition-colors hover:bg-[#F8FBF9] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
                >
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages || isLoading}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  aria-label="Next page"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E8ECE8] bg-white text-[#6F8075] transition-colors hover:bg-[#F8FBF9] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
                >
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </main>
  );
}
