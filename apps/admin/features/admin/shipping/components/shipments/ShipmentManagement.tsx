'use client';

import { useRouter } from 'next/navigation';
import { RefreshCw, Truck } from 'lucide-react';

import { useShipments } from '../../hooks/useShipments';

import type {
  AdminShipment,
  ShipmentStatus,
} from '../../types/shipment.types';

const STATUSES: Array<{ value: ShipmentStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'created', label: 'Created' },
  { value: 'picked_up', label: 'Picked up' },
  { value: 'in_transit', label: 'In transit' },
  { value: 'out_for_delivery', label: 'Out for delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
  { value: 'failed', label: 'Failed' },
];

export default function ShipmentManagement() {
  const router = useRouter();

  const {
    shipments,
    pagination,
    isLoading,
    isFetching,
    isError,
    refetch,
    status,
    setStatus,
    page,
    setPage,
  } = useShipments();

  const total = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Truck size={22} className="text-[#1F5C45]" />
            <h2 className="text-xl font-semibold text-gray-900">
              Shipment Management
            </h2>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Monitor courier assignments, tracking numbers and delivery progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <SummaryCard label="Total shipments" value={total} />
        <SummaryCard
          label="Current page"
          value={`${page} / ${Math.max(totalPages, 1)}`}
        />
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label
            htmlFor="shipment-status"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Filter by shipment status
          </label>

          <select
            id="shipment-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ShipmentStatus | 'all')
            }
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/15 sm:w-64"
          >
            {STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <p className="text-sm text-gray-500">
          {total} {total === 1 ? 'shipment' : 'shipments'} found
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-[#1F5C45]" />
          <p className="mt-3 text-center text-sm text-gray-500">
            Loading shipments...
          </p>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-white px-6 py-10 text-center"
        >
          <h3 className="font-semibold text-gray-900">
            Unable to load shipments
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Check the API connection and try again.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#164536]"
          >
            Try again
          </button>
        </div>
      ) : shipments.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-14 text-center">
          <Truck size={28} className="mx-auto text-gray-400" />
          <h3 className="mt-3 font-semibold text-gray-900">
            {status === 'all' ? 'No shipments yet' : 'No matching shipments'}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {status === 'all'
              ? 'Shipments will appear here when they are created.'
              : 'Try selecting another shipment status.'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="bg-gray-50">
                  <tr>
                    <TableHeading>Shipment</TableHeading>
                    <TableHeading>Order</TableHeading>
                    <TableHeading>Courier</TableHeading>
                    <TableHeading>Tracking number</TableHeading>
                    <TableHeading>Status</TableHeading>
                    <TableHeading>Created</TableHeading>
                    <TableHeading align="right">Action</TableHeading>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {shipments.map((shipment) => (
                   <ShipmentRow
  key={shipment._id}
  shipment={shipment}
  onViewOrder={(orderId) =>
    router.push(`/orders/${orderId}`)
  }
  onViewShipment={(shipmentId) =>
    router.push(`/shipping/shipments/${shipmentId}`)
  }
/>
                  ))}
                </tbody>
              </table>
            </div>

            {isFetching && (
              <p className="border-t border-gray-100 px-4 py-2 text-xs text-gray-500">
                Updating shipment list...
              </p>
            )}
          </div>

          <nav
            aria-label="Shipment pagination"
            className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-gray-600">
              Page <strong>{page}</strong> of <strong>{Math.max(totalPages, 1)}</strong>
              {' · '}
              <strong>{total}</strong> total shipments
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage(page - 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage(page + 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </nav>
        </>
      )}
    </section>
  );
}

function ShipmentRow({
  shipment,
  onViewOrder,
  onViewShipment,
}: {
  shipment: AdminShipment;
  onViewOrder: (orderId: string) => void;
  onViewShipment: (shipmentId: string) => void;
}){
  const order =
    shipment.order && typeof shipment.order === 'object'
      ? shipment.order
      : null;

  const courier =
    shipment.courierProvider &&
    typeof shipment.courierProvider === 'object'
      ? shipment.courierProvider
      : null;

  return (
    <tr className="transition hover:bg-gray-50/70">
      <td className="px-4 py-4">
        <p className="font-semibold text-gray-900">
          #{shipment._id.slice(-8).toUpperCase()}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          ID: {shipment._id}
        </p>
      </td>

      <td className="px-4 py-4">
        {order ? (
          <div>
            <p className="font-medium text-gray-800">
              {order.orderNumber || 'Order'}
            </p>
            {order.totalAmount !== undefined && (
              <p className="mt-1 text-xs text-gray-500">
                ৳{formatAmount(order.totalAmount)}
              </p>
            )}
          </div>
        ) : (
          <span className="text-sm text-gray-400">Order unavailable</span>
        )}
      </td>

      <td className="px-4 py-4">
        <p className="text-sm font-medium text-gray-800">
          {courier?.name || 'Not assigned'}
        </p>
        {courier?.code && (
          <p className="mt-1 text-xs text-gray-500">{courier.code}</p>
        )}
      </td>

      <td className="px-4 py-4">
        {shipment.trackingNumber ? (
          <span className="font-mono text-sm text-gray-700">
            {shipment.trackingNumber}
          </span>
        ) : (
          <span className="text-sm text-gray-400">Not available</span>
        )}
      </td>

      <td className="px-4 py-4">
        <ShipmentStatusBadge status={shipment.status} />
        {shipment.failureReason && (
          <p
            title={shipment.failureReason}
            className="mt-1 max-w-40 truncate text-xs text-red-600"
          >
            {shipment.failureReason}
          </p>
        )}
      </td>

      <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600">
        {formatDate(shipment.createdAt)}
      </td>

      <td className="px-4 py-4 text-right">
  <div className="flex items-center justify-end gap-2">
    <button
      type="button"
      onClick={() => onViewShipment(shipment._id)}
      className="rounded-lg bg-[#1F5C45] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#164536]"
    >
      View shipment
    </button>

    {order && (
      <button
        type="button"
        onClick={() => onViewOrder(order._id)}
        className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-[#1F5C45] transition hover:border-[#1F5C45] hover:bg-[#E8F1EC]"
      >
        View order
      </button>
    )}
  </div>
</td>
    </tr>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}

function TableHeading({
  children,
  align = 'left',
}: {
  children: React.ReactNode;
  align?: 'left' | 'right';
}) {
  return (
    <th
      scope="col"
      className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 ${
        align === 'right' ? 'text-right' : ''
      }`}
    >
      {children}
    </th>
  );
}

function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
  const styles: Record<ShipmentStatus, string> = {
    pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    created: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    picked_up: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
    in_transit: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    out_for_delivery: 'bg-violet-50 text-violet-700 ring-violet-600/20',
    delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    cancelled: 'bg-gray-100 text-gray-700 ring-gray-500/20',
    returned: 'bg-orange-50 text-orange-700 ring-orange-600/20',
    failed: 'bg-red-50 text-red-700 ring-red-600/20',
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
        styles[status]
      }`}
    >
      {status.replaceAll('_', ' ')}
    </span>
  );
}

function formatDate(value?: string) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-BD', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatAmount(value: number) {
  return new Intl.NumberFormat('en-BD', {
    maximumFractionDigits: 0,
  }).format(value);
}
