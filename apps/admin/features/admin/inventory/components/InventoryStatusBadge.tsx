import type { InventoryStockStatus } from '../types/inventory.types';

interface InventoryStatusBadgeProps {
  status: InventoryStockStatus;
}

const STATUS_CONFIG: Record<
  InventoryStockStatus,
  {
    label: string;
    className: string;
  }
> = {
  IN_STOCK: {
    label: 'In stock',
    className: 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20',
  },

  LOW_STOCK: {
    label: 'Low stock',
    className: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  },

  OUT_OF_STOCK: {
    label: 'Out of stock',
    className: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20',
  },
};

export default function InventoryStatusBadge({ status }: InventoryStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}
