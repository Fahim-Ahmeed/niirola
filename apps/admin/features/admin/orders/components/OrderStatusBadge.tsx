import type { OrderStatus, PaymentStatus, ShipmentStatus } from '../types/order.types';

interface OrderStatusBadgeProps {
  status: OrderStatus | PaymentStatus | ShipmentStatus | string;
  type?: 'order' | 'payment' | 'shipment';
}

const statusConfig = {
  // ---------------------------------------------------------------------------
  // Order
  // ---------------------------------------------------------------------------

  pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },

  confirmed: {
    label: 'Confirmed',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },

  processing: {
    label: 'Processing',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },

  shipped: {
    label: 'Shipped',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },

  out_for_delivery: {
    label: 'Out for Delivery',
    className: 'bg-orange-50 text-orange-700 border-orange-200',
  },

  delivered: {
    label: 'Delivered',
    className: 'bg-green-50 text-green-700 border-green-200',
  },

  cancelled: {
    label: 'Cancelled',
    className: 'bg-red-50 text-red-700 border-red-200',
  },

  // ---------------------------------------------------------------------------
  // Payment
  // ---------------------------------------------------------------------------

  unpaid: {
    label: 'Unpaid',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },

  partially_paid: {
    label: 'Partially Paid',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },

  paid: {
    label: 'Paid',
    className: 'bg-green-50 text-green-700 border-green-200',
  },

  failed: {
    label: 'Failed',
    className: 'bg-red-50 text-red-700 border-red-200',
  },

  refunded: {
    label: 'Refunded',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },

  // ---------------------------------------------------------------------------
  // Shipment
  // ---------------------------------------------------------------------------

  created: {
    label: 'Created',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },

  picked_up: {
    label: 'Picked Up',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },

  in_transit: {
    label: 'In Transit',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },

  returned: {
    label: 'Returned',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
};

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = statusConfig[status as keyof typeof statusConfig] ?? {
    label: status.replace(/_/g, ' '),
    className: 'bg-gray-50 text-gray-700 border-gray-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${config.className}`}
    >
      {config.label}
    </span>
  );
}
