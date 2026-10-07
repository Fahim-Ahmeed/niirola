'use client';

import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ShipmentStatus,
} from '../types/order.types';

interface OrderFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;

  status: OrderStatus | 'all';
  onStatusChange: (value: OrderStatus | 'all') => void;

  paymentMethod: PaymentMethod | 'all';
  onPaymentMethodChange: (value: PaymentMethod | 'all') => void;

  paymentStatus: PaymentStatus | 'all';
  onPaymentStatusChange: (value: PaymentStatus | 'all') => void;

  shipmentStatus: ShipmentStatus | 'all';
  onShipmentStatusChange: (value: ShipmentStatus | 'all') => void;
}

export default function OrderFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  paymentMethod,
  onPaymentMethodChange,
  paymentStatus,
  onPaymentStatusChange,
  shipmentStatus,
  onShipmentStatusChange,
}: OrderFiltersProps) {
  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        {/* Search */}
        <div className="xl:col-span-1">
          <label
            htmlFor="order-search"
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Search Orders
          </label>

          <input
            id="order-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Order ID, phone, name or email"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-lg border border-[#DDE5DF] bg-white px-3 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#9AA69F] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />

          <p className="mt-1.5 text-[11px] leading-4 text-[#8A9890]">
            Search by order ID, customer phone, name, or email.
          </p>
        </div>

        {/* Order Status */}
        <FilterSelect
          id="order-status"
          label="Order Status"
          value={status}
          onChange={(value) => onStatusChange(value as OrderStatus | 'all')}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'pending', label: 'Pending' },
            { value: 'confirmed', label: 'Confirmed' },
            { value: 'processing', label: 'Processing' },
            { value: 'shipped', label: 'Shipped' },
            {
              value: 'out_for_delivery',
              label: 'Out for Delivery',
            },
            { value: 'delivered', label: 'Delivered' },
            { value: 'cancelled', label: 'Cancelled' },
          ]}
        />

        {/* Payment Method */}
        <FilterSelect
          id="payment-method"
          label="Payment Method"
          value={paymentMethod}
          onChange={(value) => onPaymentMethodChange(value as PaymentMethod | 'all')}
          options={[
            { value: 'all', label: 'All Methods' },
            { value: 'COD', label: 'COD' },
            { value: 'SSLCOMMERZ', label: 'SSLCOMMERZ' },
            { value: 'BKASH', label: 'bKash' },
          ]}
        />

        {/* Payment Status */}
        <FilterSelect
          id="payment-status"
          label="Payment Status"
          value={paymentStatus}
          onChange={(value) => onPaymentStatusChange(value as PaymentStatus | 'all')}
          options={[
            { value: 'all', label: 'All Payment Status' },
            { value: 'unpaid', label: 'Unpaid' },
            {
              value: 'partially_paid',
              label: 'Partially Paid',
            },
            { value: 'paid', label: 'Paid' },
            { value: 'failed', label: 'Failed' },
            { value: 'refunded', label: 'Refunded' },
          ]}
        />

        {/* Shipment Status */}
        <FilterSelect
          id="shipment-status"
          label="Shipment Status"
          value={shipmentStatus}
          onChange={(value) => onShipmentStatusChange(value as ShipmentStatus | 'all')}
          options={[
            { value: 'all', label: 'All Shipment Status' },
            { value: 'pending', label: 'Pending' },
            { value: 'created', label: 'Created' },
            { value: 'picked_up', label: 'Picked Up' },
            { value: 'in_transit', label: 'In Transit' },
            {
              value: 'out_for_delivery',
              label: 'Out for Delivery',
            },
            { value: 'delivered', label: 'Delivered' },
            { value: 'cancelled', label: 'Cancelled' },
            { value: 'returned', label: 'Returned' },
            { value: 'failed', label: 'Failed' },
          ]}
        />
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
