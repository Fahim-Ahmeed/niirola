'use client';

import Link from 'next/link';

import { useGetAdminOrderByIdQuery } from '../api/orderApi';
import type { AdminOrderItem, AdminOrderShipment } from '../types/order.types';

import OrderActions from './OrderActions';
import OrderStatusBadge from './OrderStatusBadge';

interface OrderDetailsPageContentProps {
  orderId: string;
}

const formatCurrency = (value?: number) =>
  new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(value ?? 0);

const formatDate = (value?: string) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-BD', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

const formatShippingZone = (value?: string) => {
  switch (value) {
    case 'INSIDE_DHAKA':
      return 'Inside Dhaka';

    case 'DHAKA_SUBURBAN':
      return 'Dhaka Suburban';

    case 'OUTSIDE_DHAKA':
      return 'Outside Dhaka';

    default:
      return value || '—';
  }
};

const formatShipmentStatus = (value?: string) => {
  switch (value) {
    case 'pending':
      return 'Pending';

    case 'created':
      return 'Created';

    case 'picked_up':
      return 'Picked Up';

    case 'in_transit':
      return 'In Transit';

    case 'out_for_delivery':
      return 'Out for Delivery';

    case 'delivered':
      return 'Delivered';

    case 'cancelled':
      return 'Cancelled';

    case 'returned':
      return 'Returned';

    case 'failed':
      return 'Failed';

    default:
      return value || '—';
  }
};

const getCourierName = (shipment?: AdminOrderShipment | null) => {
  if (!shipment?.courierProvider) {
    return '—';
  }

  if (typeof shipment.courierProvider === 'string') {
    return shipment.courierProvider;
  }

  return shipment.courierProvider.name || shipment.courierProvider.code || '—';
};

const getItemName = (item: AdminOrderItem) => {
  if (item.type === 'BUNDLE' || item.bundle) {
    return item.bundle?.name || item.productName || 'Bundle';
  }

  return item.productName || item.product?.name || 'Product';
};

const getItemVariantName = (item: AdminOrderItem) => {
  if (item.type === 'BUNDLE' || item.bundle) {
    return undefined;
  }

  return item.variantName || item.variant?.name;
};

export default function OrderDetailsPageContent({ orderId }: OrderDetailsPageContentProps) {
  const { data, isLoading, isError, refetch } = useGetAdminOrderByIdQuery(orderId);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#E8F1EC]" />

        <div className="h-32 animate-pulse rounded-2xl bg-white shadow-sm" />

        <div className="h-64 animate-pulse rounded-2xl bg-white shadow-sm" />

        <div className="h-48 animate-pulse rounded-2xl bg-white shadow-sm" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="text-lg font-semibold text-red-700">Unable to load order</h2>

        <p className="mt-1 text-sm text-red-600">
          The order could not be loaded. Please try again.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white hover:bg-[#164536]"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { order, payment, shipment } = data;

  const customer = typeof order.user === 'object' && order.user ? order.user : undefined;

  const customerName =
    customer?.name ||
    `${order.shippingAddress?.firstName ?? ''} ${order.shippingAddress?.lastName ?? ''}`.trim() ||
    'Guest Customer';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/orders" className="text-sm font-medium text-[#1F5C45] hover:underline">
            ← Back to Orders
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#263A31]">
              Order #{order.orderNumber}
            </h1>

            <OrderStatusBadge status={order.status} />
          </div>

          <p className="mt-1 text-sm text-[#6F8075]">Created {formatDate(order.createdAt)}</p>
        </div>

        <OrderActions order={order} />
      </div>

      {/* Customer + Shipping */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#DDE5DF] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-[#263A31]">Customer</h2>

          <div className="mt-4 space-y-2 text-sm">
            <p className="font-medium text-[#263A31]">{customerName}</p>

            {customer?.email && <p className="text-[#6F8075]">{customer.email}</p>}

            {(customer?.phone || order.shippingAddress?.phone) && (
              <p className="text-[#6F8075]">{customer?.phone || order.shippingAddress?.phone}</p>
            )}

            {customer?.role && <p className="text-xs text-[#8A988F]">Account: {customer.role}</p>}
          </div>
        </section>

        <section className="rounded-2xl border border-[#DDE5DF] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-[#263A31]">Shipping Address</h2>

          <div className="mt-4 space-y-1 text-sm text-[#6F8075]">
            {order.shippingAddress ? (
              <>
                <p className="font-medium text-[#263A31]">
                  {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                </p>

                {order.shippingAddress.label && (
                  <p className="text-xs text-[#8A988F]">{order.shippingAddress.label}</p>
                )}

                {order.shippingAddress.addressLine && <p>{order.shippingAddress.addressLine}</p>}

                <p>
                  {[
                    order.shippingAddress.area,
                    order.shippingAddress.upazila,
                    order.shippingAddress.district,
                    order.shippingAddress.division,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>

                {order.shippingAddress.postalCode && (
                  <p>Postal Code: {order.shippingAddress.postalCode}</p>
                )}

                {order.shippingAddress.email && <p>Email: {order.shippingAddress.email}</p>}

                {order.shippingAddress.phone && <p>Phone: {order.shippingAddress.phone}</p>}
              </>
            ) : (
              <p>Shipping address unavailable.</p>
            )}
          </div>
        </section>
      </div>

      {/* Order Meta */}
      <section className="rounded-2xl border border-[#DDE5DF] bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-[#263A31]">Order Information</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs text-[#8A988F]">Order Number</p>
            <p className="mt-1 text-sm font-medium text-[#263A31]">#{order.orderNumber}</p>
          </div>

          <div>
            <p className="text-xs text-[#8A988F]">Shipping Zone</p>
            <p className="mt-1 text-sm font-medium text-[#263A31]">
              {formatShippingZone(order.shippingZone)}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#8A988F]">Payment Method</p>
            <p className="mt-1 text-sm font-medium text-[#263A31]">{order.paymentMethod}</p>
          </div>

          <div>
            <p className="text-xs text-[#8A988F]">Estimated Delivery</p>
            <p className="mt-1 text-sm font-medium text-[#263A31]">
              {formatDate(order.estimatedDelivery)}
            </p>
          </div>
        </div>
      </section>

      {/* Items */}
      <section className="overflow-hidden rounded-2xl border border-[#DDE5DF] bg-white shadow-sm">
        <div className="border-b border-[#E1E7E2] px-5 py-4">
          <h2 className="text-base font-semibold text-[#263A31]">Order Items</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#FAFAFA] text-left text-xs uppercase tracking-wide text-[#6F8075]">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">SKU</th>
                <th className="px-5 py-3 text-center">Qty</th>
                <th className="px-5 py-3 text-right">Price</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E1E7E2]">
              {order.items.map((item, index) => {
                const variantName = getItemVariantName(item);

                return (
                  <tr
                    key={`${item.variant?._id ?? item.bundle?._id ?? item.sku ?? 'item'}-${index}`}
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#263A31]">{getItemName(item)}</p>

                      {item.type === 'BUNDLE' && (
                        <p className="mt-0.5 text-xs text-[#8A988F]">Bundle</p>
                      )}

                      {variantName && (
                        <p className="mt-0.5 text-xs text-[#6F8075]">{variantName}</p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-[#6F8075]">
                      {item.sku || item.variant?.sku || '—'}
                    </td>

                    <td className="px-5 py-4 text-center text-[#263A31]">{item.quantity}</td>

                    <td className="px-5 py-4 text-right font-medium text-[#263A31]">
                      {formatCurrency(item.price)}
                    </td>

                    <td className="px-5 py-4 text-right font-medium text-[#263A31]">
                      {formatCurrency(item.totalPrice ?? item.price * item.quantity)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Payment + Shipment */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Payment */}
        <section className="rounded-2xl border border-[#DDE5DF] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-[#263A31]">Payment</h2>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#6F8075]">Method</span>

              <span className="font-medium text-[#263A31]">{order.paymentMethod}</span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-[#6F8075]">Order Payment Status</span>

              <OrderStatusBadge status={order.paymentStatus} type="payment" />
            </div>

            {payment?.status && payment.status !== order.paymentStatus && (
              <div className="flex justify-between gap-4">
                <span className="text-[#6F8075]">Transaction Status</span>

                <OrderStatusBadge status={payment.status} type="payment" />
              </div>
            )}

            <div className="flex justify-between gap-4">
              <span className="text-[#6F8075]">Paid Amount</span>

              <span className="font-medium text-[#263A31]">{formatCurrency(order.paidAmount)}</span>
            </div>

            {order.advanceAmount !== undefined && (
              <div className="flex justify-between gap-4">
                <span className="text-[#6F8075]">Advance Amount</span>

                <span className="font-medium text-[#263A31]">
                  {formatCurrency(order.advanceAmount)}
                </span>
              </div>
            )}

            {order.codAmount !== undefined && (
              <div className="flex justify-between gap-4">
                <span className="text-[#6F8075]">COD Amount</span>

                <span className="font-medium text-[#263A31]">
                  {formatCurrency(order.codAmount)}
                </span>
              </div>
            )}

            {payment?.gateway && (
              <div className="flex justify-between gap-4">
                <span className="text-[#6F8075]">Gateway</span>

                <span className="font-medium text-[#263A31]">{payment.gateway}</span>
              </div>
            )}

            {payment?.transactionId && (
              <div className="border-t border-[#E1E7E2] pt-3">
                <p className="text-[#6F8075]">Transaction ID</p>

                <p className="mt-1 break-all font-medium text-[#263A31]">{payment.transactionId}</p>
              </div>
            )}

            {payment?.gatewayTransactionId && (
              <div>
                <p className="text-[#6F8075]">Gateway Transaction ID</p>

                <p className="mt-1 break-all font-medium text-[#263A31]">
                  {payment.gatewayTransactionId}
                </p>
              </div>
            )}

            {payment?.paidAt && (
              <div>
                <p className="text-[#6F8075]">Paid At</p>

                <p className="mt-1 font-medium text-[#263A31]">{formatDate(payment.paidAt)}</p>
              </div>
            )}

            <div className="flex justify-between gap-4 border-t border-[#E1E7E2] pt-3">
              <span className="font-medium text-[#263A31]">Total</span>

              <span className="font-bold text-[#1F5C45]">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </section>

        {/* Shipment */}
        <section className="rounded-2xl border border-[#DDE5DF] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-[#263A31]">Shipment</h2>

          {shipment ? (
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#6F8075]">Status</span>

                <OrderStatusBadge status={shipment.status ?? 'pending'} type="shipment" />
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-[#6F8075]">Carrier</span>

                <span className="text-right font-medium text-[#263A31]">
                  {getCourierName(shipment)}
                </span>
              </div>

              {shipment.courierProvider &&
                typeof shipment.courierProvider !== 'string' &&
                shipment.courierProvider.code && (
                  <div className="flex justify-between gap-4">
                    <span className="text-[#6F8075]">Carrier Code</span>

                    <span className="font-medium text-[#263A31]">
                      {shipment.courierProvider.code}
                    </span>
                  </div>
                )}

              <div className="flex justify-between gap-4">
                <span className="text-[#6F8075]">Tracking Number</span>

                <span className="break-all text-right font-medium text-[#263A31]">
                  {shipment.trackingNumber || '—'}
                </span>
              </div>

              {shipment.packageWeight !== undefined && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#6F8075]">Package Weight</span>

                  <span className="font-medium text-[#263A31]">{shipment.packageWeight} g</span>
                </div>
              )}

              {shipment.packageCount !== undefined && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#6F8075]">Package Count</span>

                  <span className="font-medium text-[#263A31]">{shipment.packageCount}</span>
                </div>
              )}

              {shipment.estimatedDeliveryDate && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#6F8075]">Estimated Delivery</span>

                  <span className="text-right font-medium text-[#263A31]">
                    {formatDate(shipment.estimatedDeliveryDate)}
                  </span>
                </div>
              )}

              {shipment.pickupAt && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#6F8075]">Picked Up At</span>

                  <span className="text-right font-medium text-[#263A31]">
                    {formatDate(shipment.pickupAt)}
                  </span>
                </div>
              )}

              {shipment.deliveredAt && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#6F8075]">Delivered At</span>

                  <span className="text-right font-medium text-[#263A31]">
                    {formatDate(shipment.deliveredAt)}
                  </span>
                </div>
              )}

              {shipment.failureReason && (
                <div className="border-t border-red-100 pt-3">
                  <p className="text-red-600">Failure Reason</p>

                  <p className="mt-1 text-sm text-red-700">{shipment.failureReason}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#6F8075]">Shipment has not been created yet.</p>
          )}
        </section>
      </div>

      {/* Price Summary */}
      <section className="rounded-2xl border border-[#DDE5DF] bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-[#263A31]">Order Summary</h2>

        <div className="mt-4 ml-auto max-w-sm space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-[#6F8075]">Subtotal</span>

            <span className="text-[#263A31]">{formatCurrency(order.subtotal)}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-[#6F8075]">Discount</span>

            <span className="text-[#263A31]">-{formatCurrency(order.discountAmount)}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-[#6F8075]">Shipping</span>

            <span className="text-[#263A31]">{formatCurrency(order.customerShippingCharge)}</span>
          </div>

          <div className="flex justify-between gap-4 border-t border-[#E1E7E2] pt-3 text-base">
            <span className="font-semibold text-[#263A31]">Total</span>

            <span className="font-bold text-[#1F5C45]">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
      </section>

      {/* Order Timeline */}
      <section className="rounded-2xl border border-[#DDE5DF] bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-[#263A31]">Order Timeline</h2>

        <div className="mt-5 space-y-4">
          {order.trackingHistory?.length ? (
            [...order.trackingHistory].reverse().map((entry, index) => (
              <div key={`${entry.timestamp ?? 'event'}-${index}`} className="flex gap-3">
                <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#1F5C45]" />

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderStatusBadge status={entry.status} />

                    {entry.source && (
                      <span className="rounded-full bg-[#F4F7F5] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#6F8075]">
                        {entry.source}
                      </span>
                    )}

                    {entry.timestamp && (
                      <span className="text-xs text-[#8A988F]">{formatDate(entry.timestamp)}</span>
                    )}
                  </div>

                  {entry.note && <p className="mt-1 text-sm text-[#6F8075]">{entry.note}</p>}

                  {entry.updatedBy && (
                    <p className="mt-1 text-xs text-[#8A988F]">
                      {' '}
                      Updated by:{' '}
                      {typeof entry.updatedBy === 'object'
                        ? entry.updatedBy.name || entry.updatedBy.email || 'Admin'
                        : entry.updatedBy}{' '}
                    </p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-[#6F8075]">No tracking history available.</p>
          )}
        </div>
      </section>

      {/* Shipment Timeline */}
      {shipment?.trackingHistory?.length ? (
        <section className="rounded-2xl border border-[#DDE5DF] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-[#263A31]">Shipment Timeline</h2>

          <div className="mt-5 space-y-4">
            {[...shipment.trackingHistory].reverse().map((entry, index) => (
              <div key={`${entry.timestamp ?? 'shipment-event'}-${index}`} className="flex gap-3">
                <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#C5A46D]" />

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-[#263A31]">
                      {formatShipmentStatus(entry.status)}
                    </span>

                    {entry.timestamp && (
                      <span className="text-xs text-[#8A988F]">{formatDate(entry.timestamp)}</span>
                    )}
                  </div>

                  {entry.description && (
                    <p className="mt-1 text-sm text-[#6F8075]">{entry.description}</p>
                  )}

                  {entry.note && <p className="mt-1 text-sm text-[#6F8075]">{entry.note}</p>}

                  {entry.location && (
                    <p className="mt-1 text-xs text-[#8A988F]">Location: {entry.location}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
