'use client';

import Image from 'next/image';
import { Search, UserPlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useGetCustomersQuery } from '@/features/admin/customers/api/customerApi';

import type { Customer } from '@/features/admin/customers/types/customer.types';

interface AddAdminDialogProps {
  open: boolean;
  onClose: () => void;
  onAddAdmin: (userId: string) => Promise<void>;
  isAddingAdmin?: boolean;
}

const DEBOUNCE_DELAY = 400;

export const AddAdminDialog = ({
  open,
  onClose,
  onAddAdmin,
  isAddingAdmin = false,
}: AddAdminDialogProps) => {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    if (!open) return;

    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, DEBOUNCE_DELAY);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [search, open]);

  const {
    data,
    isLoading: isCustomersLoading,
    isFetching: isCustomersFetching,
    isError,
  } = useGetCustomersQuery(
    {
      page: 1,
      limit: 10,
      search: debouncedSearch || undefined,
      status: 'all',
    },
    {
      skip: !open,
    },
  );

  const customers = data?.items ?? [];

  const handleClose = () => {
    if (isAddingAdmin) return;

    setSearch('');
    setDebouncedSearch('');
    setSelectedCustomer(null);
    onClose();
  };

  const handleAddAdmin = async () => {
    if (!selectedCustomer || isAddingAdmin) return;

    await onAddAdmin(selectedCustomer.id);
  };

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-admin-dialog-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="add-admin-dialog-title" className="text-lg font-semibold text-[#164536]">
              Add Admin
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select an existing customer to promote to admin.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isAddingAdmin}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 p-6">
          {/* Search */}
          <div>
            <label
              htmlFor="admin-customer-search"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Search customer
            </label>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                id="admin-customer-search"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSelectedCustomer(null);
                }}
                placeholder="Search by name or email"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
              />
            </div>
          </div>

          {/* Customer list */}
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">Select a customer</p>

            <div className="max-h-72 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-2">
              {isCustomersLoading || isCustomersFetching ? (
                <div className="flex min-h-32 items-center justify-center">
                  <p className="text-sm text-slate-500">Loading customers...</p>
                </div>
              ) : isError ? (
                <div className="flex min-h-32 items-center justify-center">
                  <p className="text-sm text-red-500">Failed to load customers.</p>
                </div>
              ) : customers.length === 0 ? (
                <div className="flex min-h-32 items-center justify-center">
                  <p className="text-sm text-slate-500">No customers found.</p>
                </div>
              ) : (
                customers.map((customer) => {
                  const isSelected = selectedCustomer?.id === customer.id;

                  return (
                    <button
                      key={customer.id}
                      type="button"
                      onClick={() => setSelectedCustomer(customer)}
                      disabled={isAddingAdmin}
                      className={[
                        'flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors',
                        isSelected
                          ? 'border-[#1F5C45] bg-[#E8F1EC]'
                          : 'border-transparent hover:border-slate-200 hover:bg-slate-50',
                      ].join(' ')}
                    >
                      {/* Avatar */}
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#E8F1EC]">
                        {customer.profileImage?.url ? (
                          <Image
                            src={customer.profileImage.url}
                            alt={customer.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#1F5C45]">
                            {customer.name.charAt(0) || '?'.toUpperCase()}
                          </div>
                        )}
                      </div>

                      {/* Customer info */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#164536]">
                          {customer.name}
                        </p>

                        <p className="truncate text-xs text-slate-500">{customer.email}</p>

                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-[11px] text-slate-500">Google</span>

                          <span
                            className={
                              customer.authentication.google
                                ? 'text-[11px] font-medium text-[#1F5C45]'
                                : 'text-[11px] text-slate-400'
                            }
                          >
                            {customer.authentication.google ? '✓' : '—'}
                          </span>

                          <span className="text-[11px] text-slate-500">Password</span>

                          <span
                            className={
                              customer.authentication.password
                                ? 'text-[11px] font-medium text-[#1F5C45]'
                                : 'text-[11px] text-slate-400'
                            }
                          >
                            {customer.authentication.password ? '✓' : '—'}
                          </span>
                        </div>
                      </div>

                      {/* Status */}
                      <span
                        className={[
                          'shrink-0 rounded-full px-2 py-1 text-[11px] font-medium',
                          customer.isActive
                            ? 'bg-[#E8F1EC] text-[#1F5C45]'
                            : 'bg-slate-100 text-slate-500',
                        ].join(' ')}
                      >
                        {customer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected customer */}
          {selectedCustomer && (
            <div className="rounded-lg border border-[#C5A46D]/40 bg-[#F4EEDF] px-4 py-3">
              <p className="text-xs font-medium text-[#9E7D4C]">Selected customer</p>

              <p className="mt-1 text-sm font-semibold text-[#164536]">{selectedCustomer.name}</p>

              <p className="text-xs text-slate-600">{selectedCustomer.email}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={isAddingAdmin}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleAddAdmin}
            disabled={!selectedCustomer || isAddingAdmin}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />

            {isAddingAdmin ? 'Adding...' : 'Add Admin'}
          </button>
        </div>
      </div>
    </div>
  );
};
