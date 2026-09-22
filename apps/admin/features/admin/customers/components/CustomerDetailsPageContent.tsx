'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle2, Mail, MapPin, Package, Phone, XCircle } from 'lucide-react';

import { useActivateCustomerMutation, useDeactivateCustomerMutation } from '../api/customerApi';

import { useCustomerDetails } from '../hooks/useCustomers';
import { CustomerStatusDialog } from './CustomerStatusDialog';

interface CustomerDetailsPageContentProps {
  customerId: string;
}

const getTrackingDisplay = (
  trackingNumber: string | null,
  carrier: string | null,
  status: string,
) => {
  if (trackingNumber) {
    return {
      type: 'tracking' as const,
      trackingNumber,
      carrier,
    };
  }

  if (status === 'cancelled') {
    return {
      type: 'cancelled' as const,
    };
  }

  return {
    type: 'not_shipped' as const,
  };
};

const formatDate = (date?: string | null) => {
  if (!date) {
    return '—';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsedDate);
};

const formatDateTime = (date?: string | null) => {
  if (!date) {
    return '—';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsedDate);
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(amount);
};

const getOrderStatusLabel = (status: string) => {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getOrderStatusClass = (status: string) => {
  switch (status) {
    case 'delivered':
      return 'bg-[#E8F1EC] text-[#1F5C45]';

    case 'cancelled':
      return 'bg-[#F6E9E7] text-[#B9827D]';

    case 'shipped':
    case 'out_for_delivery':
      return 'bg-[#F4EEDF] text-[#9E7D4C]';

    default:
      return 'bg-gray-100 text-gray-600';
  }
};

export const CustomerDetailsPageContent = ({ customerId }: CustomerDetailsPageContentProps) => {
  const { customer, statistics, addresses, orders, isLoading, isError } =
    useCustomerDetails(customerId);

  const [activateCustomer, activateState] = useActivateCustomerMutation();

  const [deactivateCustomer, deactivateState] = useDeactivateCustomerMutation();

  const [statusDialog, setStatusDialog] = useState<{
    open: boolean;
    action: 'activate' | 'deactivate';
  }>({
    open: false,
    action: 'activate',
  });

  const openStatusDialog = (action: 'activate' | 'deactivate') => {
    setStatusDialog({
      open: true,
      action,
    });
  };

  const closeStatusDialog = () => {
    setStatusDialog((current) => ({
      ...current,
      open: false,
    }));
  };

  const handleConfirmStatusChange = async () => {
    try {
      if (statusDialog.action === 'activate') {
        await activateCustomer(customerId).unwrap();

        toast.success('Customer activated successfully');
      } else {
        await deactivateCustomer(customerId).unwrap();

        toast.success('Customer deactivated successfully');
      }

      closeStatusDialog();
    } catch (error) {
      console.error('CUSTOMER STATUS UPDATE ERROR:', error);

      toast.error('Failed to update customer status');
    }
  };

  console.log('CUSTOMER DETAILS:', {
    customer,
    statistics,
    addresses,
    orders,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {' '}
        <div className="h-10 w-40 animate-pulse rounded-lg bg-gray-200" />
        <div className="h-40 animate-pulse rounded-xl bg-gray-100" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
      </div>
    );
  }

  if (isError || !customer || !statistics) {
    return (
      <div className="rounded-xl border border-[#E4E7EC] bg-white px-6 py-16 text-center">
        {' '}
        <XCircle className="mx-auto h-10 w-10 text-[#B9827D]" />
        <h2 className="mt-4 text-lg font-semibold text-[#101828]">Customer not found</h2>
        <p className="mt-1 text-sm text-[#667085]">We could not load the requested customer.</p>
        <Link
          href="/customers"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#164536]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to customers
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}{' '}
      <div className="rounded-xl border border-[#E4E7EC] bg-white px-5 py-4 shadow-sm">
        {' '}
        <Link
          href="/customers"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#475467] transition-colors hover:text-[#1F5C45]"
        >
          {' '}
          <ArrowLeft className="h-4 w-4" />
          Back to customers{' '}
        </Link>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC]">
            <Package className="h-5 w-5 text-[#1F5C45]" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#164536]">
              Customer Details
            </h1>

            <p className="mt-1 text-sm text-[#667085]">
              View customer information, addresses, and order history.
            </p>
          </div>
        </div>
      </div>
      {/* Customer Profile */}
      <section className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F1EC] text-xl font-semibold text-[#1F5C45]">
              {customer.profileImage?.url ? (
                <Image
                  src={customer.profileImage.url}
                  alt={customer.name ?? 'Customer'}
                  width={64}
                  height={64}
                  className="h-full w-full object-cover"
                />
              ) : (
                (customer.name?.charAt(0) ?? '?').toUpperCase()
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-[#101828]">{customer.name}</h2>

                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                    customer.isActive ? 'bg-[#E8F1EC] text-[#1F5C45]' : 'bg-gray-100 text-[#475467]'
                  }`}
                >
                  {customer.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="mt-2 flex flex-col gap-1 text-sm text-[#475467] sm:flex-row sm:gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-[#667085]" />
                  {customer.email}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  {customer.isEmailVerified ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-[#1F5C45]" />
                      Email verified
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-[#B9827D]" />
                      Email not verified
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Customer Status Action */}
          <div className="flex flex-col items-start gap-3 md:items-end">
            <div className="text-left md:text-right">
              <p className="text-xs font-medium text-[#667085]">Customer since</p>

              <p className="mt-1 text-sm font-semibold text-[#101828]">
                {formatDate(customer.createdAt)}
              </p>
            </div>

            {customer.isActive ? (
              <button
                type="button"
                onClick={() => openStatusDialog('deactivate')}
                disabled={deactivateState.isLoading}
                className="inline-flex items-center gap-2 rounded-lg border border-[#B9827D] bg-white px-4 py-2 text-sm font-medium text-[#B9827D] transition-colors hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle className="h-4 w-4" />
                Deactivate
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openStatusDialog('activate')}
                disabled={activateState.isLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                Activate
              </button>
            )}
          </div>
        </div>
      </section>
      {/* Statistics */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#667085]">Total Orders</p>

              <p className="mt-2 text-2xl font-semibold text-[#101828]">{statistics.totalOrders}</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
              <Package className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#667085]">Total Spent</p>

              <p className="mt-2 text-2xl font-semibold text-[#101828]">
                {formatCurrency(statistics.totalSpent)}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4EEDF] text-[#9E7D4C]">
              <span className="text-lg font-semibold">৳</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#667085]">Last Order</p>

              <p className="mt-2 text-sm font-semibold text-[#101828]">
                {statistics.lastOrder
                  ? formatDate(statistics.lastOrder.createdAt)
                  : 'No orders yet'}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F6E9E7] text-[#B9827D]">
              <Package className="h-5 w-5" />
            </div>
          </div>
        </div>
      </section>
      {/* Addresses */}
      <section className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm">
        <div className="border-b border-[#E4E7EC] px-6 py-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#1F5C45]" />

            <h2 className="text-base font-semibold text-[#101828]">Addresses</h2>
          </div>

          <p className="mt-1 text-sm text-[#667085]">Saved addresses for this customer.</p>
        </div>

        {addresses.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <MapPin className="mx-auto h-8 w-8 text-gray-300" />

            <p className="mt-3 text-sm text-[#667085]">No saved addresses.</p>
          </div>
        ) : (
          <div className="grid gap-4 p-6 md:grid-cols-2">
            {addresses.map((address) => (
              <div
                key={address._id}
                className="rounded-lg border border-[#E4E7EC] bg-[#FCFDFC] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#101828]">{address.label}</h3>

                      {address.isDefault && (
                        <span className="rounded-full bg-[#E8F1EC] px-2 py-0.5 text-[11px] font-medium text-[#1F5C45]">
                          Default
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm font-semibold text-[#344054]">
                      {address.firstName} {address.lastName}
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-2 text-sm text-[#475467]">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#667085]" />

                    <span>
                      {address.addressLine}, {address.area}, {address.district}, {address.division}
                      {address.postalCode ? ` - ${address.postalCode}` : ''}
                    </span>
                  </p>

                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-[#667085]" />
                    {address.phone}
                  </p>

                  <p className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-[#667085]" />
                    {address.email}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      {/* Order History */}
      <section className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm">
        <div className="border-b border-[#E4E7EC] px-6 py-4">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-[#1F5C45]" />

            <h2 className="text-base font-semibold text-[#101828]">Order History</h2>
          </div>

          <p className="mt-1 text-sm text-[#667085]">All orders placed by this customer.</p>
        </div>

        {orders.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <Package className="mx-auto h-8 w-8 text-gray-300" />

            <p className="mt-3 text-sm text-[#667085]">No orders found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="border-b border-[#E4E7EC] bg-[#F8FAF9]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#475467]">
                    Order
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#475467]">
                    Date
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#475467]">
                    Items
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#475467]">
                    Total
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#475467]">
                    Status
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#475467]">
                    Tracking
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0F2F4]">
                {orders.map((order) => (
                  <tr key={order._id} className="transition-colors hover:bg-[#F8FAF9]">
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-[#101828]">
                        #{order._id.slice(-8).toUpperCase()}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm text-[#344054]">{formatDate(order.createdAt)}</p>

                      <p className="mt-0.5 text-xs text-[#667085]">
                        {formatDateTime(order.createdAt)}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm text-[#344054]">
                        {order.items.reduce((total, item) => total + item.quantity, 0)} item(s)
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-[#101828]">
                        {formatCurrency(order.totalAmount)}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getOrderStatusClass(
                          order.status,
                        )}`}
                      >
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {(() => {
                        const tracking = getTrackingDisplay(
                          order.trackingNumber,
                          order.carrier,
                          order.status,
                        );

                        if (tracking.type === 'tracking') {
                          return (
                            <div>
                              <p className="text-sm font-medium text-[#344054]">
                                {tracking.trackingNumber}
                              </p>

                              {tracking.carrier && (
                                <p className="mt-0.5 text-xs text-[#667085]">{tracking.carrier}</p>
                              )}
                            </div>
                          );
                        }

                        if (tracking.type === 'cancelled') {
                          return (
                            <span className="inline-flex rounded-full bg-[#F6E9E7] px-2.5 py-1 text-xs font-medium text-[#B9827D]">
                              Cancelled
                            </span>
                          );
                        }

                        return (
                          <span className="inline-flex rounded-full bg-[#F4EEDF] px-2.5 py-1 text-xs font-medium text-[#9E7D4C]">
                            Not shipped
                          </span>
                        );
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {/* Customer Status Dialog */}
      <CustomerStatusDialog
        open={statusDialog.open}
        customerName={customer.name}
        action={statusDialog.action}
        isLoading={
          statusDialog.action === 'activate' ? activateState.isLoading : deactivateState.isLoading
        }
        onConfirm={handleConfirmStatusChange}
        onCancel={closeStatusDialog}
      />
    </div>
  );
};
