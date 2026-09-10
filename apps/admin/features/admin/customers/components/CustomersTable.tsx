'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Eye, MoreHorizontal, UserCheck, UserX } from 'lucide-react';

import type { Customer } from '../types/customer.types';

interface CustomersTableProps {
  customers: Customer[];
  isLoading?: boolean;
  isActivating?: boolean;
  isDeactivating?: boolean;
  onActivate: (customerId: string) => void;
  onDeactivate: (customerId: string) => void;
}

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
};

export const CustomersTable = ({
  customers,
  isLoading = false,
  isActivating = false,
  isDeactivating = false,
  onActivate,
  onDeactivate,
}: CustomersTableProps) => {
  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="space-y-4 p-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-lg bg-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
        <h3 className="text-base font-semibold text-gray-900">No customers found</h3>

        <p className="mt-1 text-sm text-gray-500">Try changing your search or filter.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Customer
              </th>

              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Email
              </th>

              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Status
              </th>

              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Email Verified
              </th>

              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Joined
              </th>

              <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {customers.map((customer) => (
              <tr key={customer.id} className="transition-colors hover:bg-gray-50">
                {/* Customer */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F1EC] text-sm font-semibold text-[#1F5C45]">
                      {customer.profileImage?.url ? (
                        <Image
                          src={customer.profileImage.url}
                          alt={customer.name}
                          width={72}
                          height={72}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        customer.name?.charAt(0)?.toUpperCase() || '?'
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {customer.name}
                      </p>

                      <p className="text-xs text-gray-500">Customer</p>
                    </div>
                  </div>
                </td>

                {/* Email */}
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-700">{customer.email}</span>
                </td>

                {/* Status */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                      customer.isActive
                        ? 'bg-[#E8F1EC] text-[#1F5C45]'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {customer.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>

                {/* Email verification */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                      customer.isEmailVerified
                        ? 'bg-[#E8F1EC] text-[#1F5C45]'
                        : 'bg-[#F6E9E7] text-[#B9827D]'
                    }`}
                  >
                    {customer.isEmailVerified ? 'Verified' : 'Not verified'}
                  </span>
                </td>

                {/* Joined */}
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-600">{formatDate(customer.createdAt)}</span>
                </td>

                {/* Actions */}
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-[#E8F1EC] hover:text-[#1F5C45]"
                      title="View customer"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>

                    {customer.isActive ? (
                      <button
                        type="button"
                        onClick={() => onDeactivate(customer.id)}
                        disabled={isDeactivating}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-[#F6E9E7] hover:text-[#B9827D] disabled:cursor-not-allowed disabled:opacity-50"
                        title="Deactivate customer"
                      >
                        <UserX className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onActivate(customer.id)}
                        disabled={isActivating}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-[#E8F1EC] hover:text-[#1F5C45] disabled:cursor-not-allowed disabled:opacity-50"
                        title="Activate customer"
                      >
                        <UserCheck className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
                      title="More actions"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
