'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, Users } from 'lucide-react';

import { useCustomers } from '../hooks/useCustomers';
import type { Customer, CustomerStatus } from '../types/customer.types';

import { CustomersTable } from './CustomersTable';
import { CustomerStatusDialog } from './CustomerStatusDialog';

const ITEMS_PER_PAGE = 10;
const DEBOUNCE_DELAY = 400;

export function CustomersPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = Math.max(Number(searchParams.get('page')) || 1, 1);

  const search = searchParams.get('search')?.trim() ?? '';

  const statusParam = searchParams.get('status');

  const status: CustomerStatus =
    statusParam === 'active' || statusParam === 'inactive' ? statusParam : 'all';

  const [searchInput, setSearchInput] = useState(search);

  const [statusDialog, setStatusDialog] = useState<{
    open: boolean;
    customer: Customer | null;
    action: 'activate' | 'deactivate';
  }>({
    open: false,
    customer: null,
    action: 'activate',
  });

  const updateParams = useCallback(
    (updates: Record<string, string | number | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (
          value === null ||
          value === '' ||
          (key === 'page' && Number(value) === 1) ||
          (key === 'status' && value === 'all')
        ) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      const queryString = params.toString();

      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    const normalizedInput = searchInput.trim();

    if (normalizedInput === search) {
      return;
    }

    const timeout = window.setTimeout(() => {
      updateParams({
        search: normalizedInput || null,
        page: 1,
      });
    }, DEBOUNCE_DELAY);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [searchInput, search, updateParams]);

  const { customers, pagination, isLoading, isActivating, isDeactivating, activate, deactivate } =
    useCustomers({
      page,
      limit: ITEMS_PER_PAGE,
      search,
      status,
    });

  const openStatusDialog = (customer: Customer, action: 'activate' | 'deactivate') => {
    setStatusDialog({
      open: true,
      customer,
      action,
    });
  };

  const closeStatusDialog = () => {
    setStatusDialog((current) => ({
      ...current,
      open: false,
      customer: null,
    }));
  };

  const handleConfirmStatusChange = async () => {
    if (!statusDialog.customer) {
      return;
    }

    if (statusDialog.action === 'activate') {
      await activate(statusDialog.customer.id);
    } else {
      await deactivate(statusDialog.customer.id);
    }

    closeStatusDialog();
  };

  const handleStatusChange = (value: CustomerStatus) => {
    updateParams({
      status: value === 'all' ? null : value,
      page: 1,
    });
  };

  const handlePageChange = (nextPage: number) => {
    updateParams({
      page: nextPage,
    });
  };

  return (
    <div className="min-h-full bg-[#F8FAF9] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page Header */}
        <div className="rounded-xl border border-[#E4E7EC] bg-white px-5 py-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC]">
              <Users className="h-5 w-5 text-[#1F5C45]" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#164536]">Customers</h1>

              <p className="mt-1 text-sm text-[#667085]">
                Manage and monitor your store customers.
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <section className="rounded-xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Search */}
            <div className="relative w-full md:max-w-md">
              <label htmlFor="customer-search" className="sr-only">
                Search customers
              </label>

              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />

              <input
                id="customer-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search customers..."
                className="h-10 w-full rounded-lg border border-[#C7CDD5] bg-white pl-10 pr-4 text-sm font-medium text-[#101828] outline-none transition placeholder:text-[#667085] hover:border-[#98A2B3] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#E8F1EC]"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-3">
              <label htmlFor="customer-status" className="text-sm font-medium text-[#344054]">
                Status
              </label>

              <select
                id="customer-status"
                value={status}
                onChange={(event) => handleStatusChange(event.target.value as CustomerStatus)}
                className="h-10 min-w-[140px] rounded-lg border border-[#C7CDD5] bg-white px-3 text-sm font-medium text-[#101828] outline-none transition hover:border-[#98A2B3] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#E8F1EC]"
              >
                <option value="all">All customers</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </section>

        {/* Customers Table */}
        <CustomersTable
          customers={customers}
          isLoading={isLoading}
          isActivating={isActivating}
          isDeactivating={isDeactivating}
          onActivate={(customerId) => {
            const customer = customers.find((item) => item.id === customerId);

            if (customer) {
              openStatusDialog(customer, 'activate');
            }
          }}
          onDeactivate={(customerId) => {
            const customer = customers.find((item) => item.id === customerId);

            if (customer) {
              openStatusDialog(customer, 'deactivate');
            }
          }}
        />

        {/* Pagination */}
        {!isLoading && pagination && pagination.totalPages > 1 && (
          <div className="flex flex-col gap-3 rounded-xl border border-[#E4E7EC] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-[#667085]">
              Showing page <span className="font-semibold text-[#344054]">{pagination.page}</span>{' '}
              of <span className="font-semibold text-[#344054]">{pagination.totalPages}</span>
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => handlePageChange(pagination.page - 1)}
                className="rounded-lg border border-[#C7CDD5] bg-white px-3 py-2 text-sm font-medium text-[#344054] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => handlePageChange(pagination.page + 1)}
                className="rounded-lg border border-[#C7CDD5] bg-white px-3 py-2 text-sm font-medium text-[#344054] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Customer Status Dialog */}
        <CustomerStatusDialog
          open={statusDialog.open}
          customerName={statusDialog.customer?.name}
          action={statusDialog.action}
          isLoading={statusDialog.action === 'activate' ? isActivating : isDeactivating}
          onConfirm={handleConfirmStatusChange}
          onCancel={closeStatusDialog}
        />
      </div>
    </div>
  );
}
