'use client';

import type {
  AdminPaymentGateway,
  AdminPaymentStatus,
  AdminPaymentType,
} from '../types/payment.types';

interface PaymentFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;

  status: AdminPaymentStatus | 'all';
  onStatusChange: (value: AdminPaymentStatus | 'all') => void;

  paymentType: AdminPaymentType | 'all';
  onPaymentTypeChange: (value: AdminPaymentType | 'all') => void;

  gateway: AdminPaymentGateway | 'all';
  onGatewayChange: (value: AdminPaymentGateway | 'all') => void;

  dateFrom: string;
  onDateFromChange: (value: string) => void;

  dateTo: string;
  onDateToChange: (value: string) => void;

  minAmount: string;
  onMinAmountChange: (value: string) => void;

  maxAmount: string;
  onMaxAmountChange: (value: string) => void;
}

export default function PaymentFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  paymentType,
  onPaymentTypeChange,
  gateway,
  onGatewayChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  minAmount,
  onMinAmountChange,
  maxAmount,
  onMaxAmountChange,
}: PaymentFiltersProps) {
  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {/* Search */}
        <div className="xl:col-span-2">
          <label
            htmlFor="payment-search"
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Search Payments
          </label>

          <input
            id="payment-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Order number, transaction ID, phone, name or email"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-lg border border-[#DDE5DF] bg-white px-3 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#9AA69F] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />

          <p className="mt-1.5 text-[11px] leading-4 text-[#8A9890]">
            Search by order number, transaction ID, gateway reference, customer phone, name, or
            email.
          </p>
        </div>

        {/* Payment Status */}
        <FilterSelect
          id="payment-status"
          label="Payment Status"
          value={status}
          onChange={(value) => onStatusChange(value as AdminPaymentStatus | 'all')}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'pending', label: 'Pending' },
            { value: 'paid', label: 'Paid' },
            { value: 'failed', label: 'Failed' },
            { value: 'cancelled', label: 'Cancelled' },
            { value: 'refunded', label: 'Refunded' },
          ]}
        />

        {/* Payment Type */}
        <FilterSelect
          id="payment-type"
          label="Payment Type"
          value={paymentType}
          onChange={(value) => onPaymentTypeChange(value as AdminPaymentType | 'all')}
          options={[
            { value: 'all', label: 'All Types' },
            {
              value: 'FULL_PAYMENT',
              label: 'Full Payment',
            },
            {
              value: 'COD_ADVANCE',
              label: 'COD Advance',
            },
          ]}
        />

        {/* Gateway */}
        <FilterSelect
          id="payment-gateway"
          label="Gateway"
          value={gateway}
          onChange={(value) => onGatewayChange(value as AdminPaymentGateway | 'all')}
          options={[
            { value: 'all', label: 'All Gateways' },
            {
              value: 'sslcommerz',
              label: 'SSLCOMMERZ',
            },
            {
              value: 'bkash',
              label: 'bKash',
            },
          ]}
        />

        {/* Date From */}
        <div>
          <label
            htmlFor="payment-date-from"
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Date From
          </label>

          <input
            id="payment-date-from"
            type="date"
            value={dateFrom}
            onChange={(event) => onDateFromChange(event.target.value)}
            className="w-full rounded-lg border border-[#DDE5DF] bg-white px-3 py-2.5 text-sm text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />
        </div>

        {/* Date To */}
        <div>
          <label
            htmlFor="payment-date-to"
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Date To
          </label>

          <input
            id="payment-date-to"
            type="date"
            value={dateTo}
            onChange={(event) => onDateToChange(event.target.value)}
            className="w-full rounded-lg border border-[#DDE5DF] bg-white px-3 py-2.5 text-sm text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />
        </div>

        {/* Minimum Amount */}
        <div>
          <label
            htmlFor="payment-min-amount"
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Minimum Amount
          </label>

          <input
            id="payment-min-amount"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={minAmount}
            onChange={(event) => onMinAmountChange(event.target.value)}
            placeholder="0.00"
            className="w-full rounded-lg border border-[#DDE5DF] bg-white px-3 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#9AA69F] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />
        </div>

        {/* Maximum Amount */}
        <div>
          <label
            htmlFor="payment-max-amount"
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Maximum Amount
          </label>

          <input
            id="payment-max-amount"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={maxAmount}
            onChange={(event) => onMaxAmountChange(event.target.value)}
            placeholder="0.00"
            className="w-full rounded-lg border border-[#DDE5DF] bg-white px-3 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#9AA69F] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />
        </div>
      </div>
    </section>
  );
}

/*
 * ============================================================================
 * Shared Select
 * ============================================================================
 */

interface FilterSelectOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterSelectOption[];
}

function FilterSelect({ id, label, value, onChange, options }: FilterSelectProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[#52645A]">
        {label}
      </label>

      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-[#DDE5DF] bg-white px-3 py-2.5 text-sm text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
