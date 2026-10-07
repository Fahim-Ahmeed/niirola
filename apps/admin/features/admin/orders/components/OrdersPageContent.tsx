'use client';

import OrdersPageHeader from './OrdersPageHeader';
import OrderEmptyState from './OrderEmptyState';
import OrderFilters from './OrderFilters';
import OrderLoadingState from './OrderLoadingState';
import OrdersTable from './OrdersTable';

import { useOrders } from '../hooks/useOrders';

export default function OrdersPageContent() {
  const {
    orders,
    pagination,

    isLoading,
    isError,
    error,
    refetch,

    status,
    setStatus,

    paymentMethod,
    setPaymentMethod,

    paymentStatus,
    setPaymentStatus,

    shipmentStatus,
    setShipmentStatus,

    search,
    setSearch,

    page,
    setPage,
  } = useOrders();

  /*
   * ===========================================================================
   * Loading
   * ===========================================================================
   */

  if (isLoading) {
    return (
      <main className="space-y-6">
        <OrdersPageHeader orderCount={pagination?.totalOrders ?? 0} />

        <OrderLoadingState />
      </main>
    );
  }

  /*
   * ===========================================================================
   * Error
   * ===========================================================================
   */

  if (isError) {
    return (
      <main className="space-y-6">
        <OrdersPageHeader orderCount={pagination?.totalOrders ?? 0} />

        <section
          role="alert"
          className="rounded-2xl border border-red-200 bg-white px-6 py-10 text-center shadow-sm"
        >
          <div
            aria-hidden="true"
            className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-600"
          >
            !
          </div>

          <h2 className="mt-4 text-base font-semibold text-[#263A31]">Unable to load orders</h2>

          <p className="mt-1 text-sm text-[#6F8075]">
            Failed to load order data. Please try again.
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-5 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
          >
            Try again
          </button>

          {process.env.NODE_ENV === 'development' && error && (
            <p className="mx-auto mt-3 max-w-lg truncate text-xs text-[#9AA69F]">
              {JSON.stringify(error)}
            </p>
          )}
        </section>
      </main>
    );
  }

  const hasOrders = orders.length > 0;

  const hasActiveFilters =
    Boolean(search.trim()) ||
    status !== 'all' ||
    paymentMethod !== 'all' ||
    paymentStatus !== 'all' ||
    shipmentStatus !== 'all';

  /*
   * ===========================================================================
   * Main
   * ===========================================================================
   */

  return (
    <main className="space-y-6">
      <OrdersPageHeader orderCount={pagination?.totalOrders ?? 0} />

      <OrderFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        paymentStatus={paymentStatus}
        onPaymentStatusChange={setPaymentStatus}
        shipmentStatus={shipmentStatus}
        onShipmentStatusChange={setShipmentStatus}
      />

      {!hasOrders ? (
        <OrderEmptyState
          title={hasActiveFilters ? 'No orders found' : 'No orders yet'}
          description={
            hasActiveFilters
              ? 'Try changing your search or filters to find the orders you are looking for.'
              : 'Customer orders will appear here once they are placed.'
          }
        />
      ) : (
        <>
          <OrdersTable orders={orders} isLoading={false} />

          {pagination && pagination.totalPages > 1 && (
            <OrderPagination
              page={page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </main>
  );
}

/*
 * ===========================================================================
 * Pagination
 * ===========================================================================
 */

interface OrderPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function OrderPagination({ page, totalPages, onPageChange }: OrderPaginationProps) {
  const hasPrevPage = page > 1;
  const hasNextPage = page < totalPages;

  return (
    <nav
      aria-label="Order pagination"
      className="flex flex-col gap-3 rounded-2xl border border-[#E1E7E2] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-[#6F8075]">
        Page <span className="font-semibold text-[#263A31]">{page}</span> of{' '}
        <span className="font-semibold text-[#263A31]">{totalPages}</span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPrevPage}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-[#DDE5DF] bg-white px-3.5 py-2 text-sm font-medium text-[#263A31] transition hover:bg-[#F8FAF8] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <button
          type="button"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-[#DDE5DF] bg-white px-3.5 py-2 text-sm font-medium text-[#263A31] transition hover:bg-[#F8FAF8] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </nav>
  );
}
