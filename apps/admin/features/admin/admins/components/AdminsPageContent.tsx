'use client';

import { useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

import {
  useActivateAdminMutation,
  useDeactivateAdminMutation,
  useUpdateUserRoleMutation,
} from '../api/adminApi';
import { useAdmins } from '../hooks/useAdmins';
import { useAdminAuth } from '../../../auth/context/AdminAuthContext';
import type { Admin } from '../types/admin.types';

import { AddAdminDialog } from './AddAdminDialog';
import { AdminsTable } from './AdminsTable';

export const AdminsPageContent = () => {
  const {
    admins,
    pagination,
    search,
    setSearch,
    status,
    setStatus,
    page,
    setPage,
    isLoading,
    isFetching,
  } = useAdmins();

  const { user: currentAdmin } = useAdminAuth();

  const [activateAdmin, { isLoading: isActivating }] = useActivateAdminMutation();

  const [deactivateAdmin, { isLoading: isDeactivating }] = useDeactivateAdminMutation();

  const [updateUserRole, { isLoading: isAddingAdmin }] = useUpdateUserRoleMutation();

  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);

  const [isAddAdminOpen, setIsAddAdminOpen] = useState(false);

  const currentAdminId = currentAdmin?.id;

  const handleActivate = async (admin: Admin) => {
    setSelectedAdmin(admin);

    try {
      await activateAdmin(admin.id).unwrap();

      toast.success('Admin activated successfully');
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error !== null &&
        'data' in error &&
        typeof error.data === 'object' &&
        error.data !== null &&
        'message' in error.data &&
        typeof error.data.message === 'string'
          ? error.data.message
          : 'Failed to activate admin';

      toast.error(message);
    } finally {
      setSelectedAdmin(null);
    }
  };

  const handleDeactivate = async (admin: Admin) => {
    setSelectedAdmin(admin);

    try {
      await deactivateAdmin(admin.id).unwrap();

      toast.success('Admin deactivated successfully');
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error !== null &&
        'data' in error &&
        typeof error.data === 'object' &&
        error.data !== null &&
        'message' in error.data &&
        typeof error.data.message === 'string'
          ? error.data.message
          : 'Failed to deactivate admin';

      toast.error(message);
    } finally {
      setSelectedAdmin(null);
    }
  };

  const handleAddAdmin = async (userId: string) => {
    try {
      await updateUserRole({
        userId,
        role: 'admin',
      }).unwrap();

      toast.success('Admin added successfully');
      setIsAddAdminOpen(false);
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error !== null &&
        'data' in error &&
        typeof error.data === 'object' &&
        error.data !== null &&
        'message' in error.data &&
        typeof error.data.message === 'string'
          ? error.data.message
          : 'Failed to add admin';

      toast.error(message);
    }
  };

  return (
    <div className="min-h-full bg-[#F8FAF9] p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#164536]">Admins</h1>

          <p className="mt-1 text-sm text-[#667085]">Manage administrative users and access.</p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddAdminOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#164536]"
        >
          <UserPlus className="h-4 w-4" />
          Add Admin
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#E8F1EC]"
            />
          </div>

          {/* Status */}
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as 'active' | 'inactive' | 'all')}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#E8F1EC]"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex min-h-60 items-center justify-center rounded-xl border border-slate-200 bg-white">
          <p className="text-sm text-slate-500">Loading admins...</p>
        </div>
      ) : (
        <>
          <AdminsTable
            admins={admins}
            currentAdminId={currentAdminId}
            isUpdating={(isActivating || isDeactivating) && selectedAdmin !== null}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
          />

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage(page - 1)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages || isFetching}
                  onClick={() => setPage(page + 1)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add Admin Dialog */}
      <AddAdminDialog
        open={isAddAdminOpen}
        onClose={() => setIsAddAdminOpen(false)}
        onAddAdmin={handleAddAdmin}
        isAddingAdmin={isAddingAdmin}
      />
    </div>
  );
};
