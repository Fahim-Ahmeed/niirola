'use client';

import PaymentFilters from './PaymentFilters';
import PaymentPageHeader from './PaymentPageHeader';
import PaymentsTable from './PaymentsTable';
import PaymentPagination from './PaymentPagination';
import { usePayments } from '../hooks/usePayments';
import PaymentLoadingState from './PaymentLoadingState';
import PaymentEmptyState from './PaymentEmptyState';
export default function PaymentPageContent() {
  const {
    payments,

    isLoading,
    isFetching,
    isError,
    refetch,

    status,
    setStatus,

    paymentType,
    setPaymentType,

    gateway,
    setGateway,

    search,
    setSearch,

    pagination,
    page,
    setPage,
    limit,

    dateFrom,
    setDateFrom,

    dateTo,
    setDateTo,

    minAmount,
    setMinAmount,

    maxAmount,
    setMaxAmount,
  } = usePayments();

  return (
    <div className="space-y-5">
      <PaymentPageHeader isFetching={isFetching} onRefresh={refetch} />

      <PaymentFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        paymentType={paymentType}
        onPaymentTypeChange={setPaymentType}
        gateway={gateway}
        onGatewayChange={setGateway}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        minAmount={minAmount}
        onMinAmountChange={setMinAmount}
        maxAmount={maxAmount}
        onMaxAmountChange={setMaxAmount}
      />

      {isLoading && <PaymentLoadingState />}

      {isError && (
        <div className="rounded-2xl border border-[#E1E7E2] bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-medium text-red-600">Failed to load payments.</p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#164536]"
          >
            Retry
          </button>
        </div>
      )}

      {!isLoading && !isError && payments.length > 0 && <PaymentsTable payments={payments} />}
      {!isLoading && !isError && pagination && payments.length > 0 && (
        <PaymentPagination
          page={page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          limit={limit}
          onPageChange={setPage}
        />
      )}
      {!isLoading && !isError && payments.length === 0 && <PaymentEmptyState />}
    </div>
  );
}
