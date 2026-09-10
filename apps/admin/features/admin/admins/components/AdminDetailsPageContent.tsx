'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  useActivateAdminMutation,
  useDeactivateAdminMutation,
  useGetAdminByIdQuery,
  useSetAdminPasswordMutation,
} from '../api/adminApi';
import { useAdminAuth } from '../../../auth/context/AdminAuthContext';

interface AdminDetailsPageContentProps {
  adminId: string;
}

export const AdminDetailsPageContent = ({ adminId }: AdminDetailsPageContentProps) => {
  const { user: currentAdmin } = useAdminAuth();

  const { data, isLoading, isError, error } = useGetAdminByIdQuery(adminId);

  const [activateAdmin, { isLoading: isActivating }] = useActivateAdminMutation();

  const [deactivateAdmin, { isLoading: isDeactivating }] = useDeactivateAdminMutation();

  const [setAdminPassword, { isLoading: isSettingPassword }] = useSetAdminPasswordMutation();

  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const admin = data?.admin;

  const isCurrentAdmin = currentAdmin?.id === adminId;

  const isUpdating = isActivating || isDeactivating || isSettingPassword;

  const getErrorMessage = (error: unknown, fallback: string) => {
    if (
      typeof error === 'object' &&
      error !== null &&
      'data' in error &&
      typeof error.data === 'object' &&
      error.data !== null &&
      'message' in error.data &&
      typeof error.data.message === 'string'
    ) {
      return error.data.message;
    }

    return fallback;
  };

  const resetPasswordForm = () => {
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const closePasswordDialog = () => {
    if (isSettingPassword) {
      return;
    }

    resetPasswordForm();
    setIsPasswordDialogOpen(false);
  };

  const handleActivate = async () => {
    if (!admin) {
      return;
    }

    try {
      await activateAdmin(admin.id).unwrap();

      toast.success('Admin activated successfully');
    } catch (mutationError: unknown) {
      toast.error(getErrorMessage(mutationError, 'Failed to activate admin'));
    }
  };

  const handleDeactivate = async () => {
    if (!admin) {
      return;
    }

    if (isCurrentAdmin) {
      toast.error('You cannot deactivate your own admin account');
      return;
    }

    try {
      await deactivateAdmin(admin.id).unwrap();

      toast.success('Admin deactivated successfully');
    } catch (mutationError: unknown) {
      toast.error(getErrorMessage(mutationError, 'Failed to deactivate admin'));
    }
  };

  const handleSetPassword = async () => {
    if (!admin || isSettingPassword) {
      return;
    }

    if (!password) {
      toast.error('Password is required');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      await setAdminPassword({
        userId: admin.id,
        password,
      }).unwrap();

      toast.success('Admin password set successfully');

      resetPasswordForm();
      setIsPasswordDialogOpen(false);
    } catch (mutationError: unknown) {
      toast.error(getErrorMessage(mutationError, 'Failed to set admin password'));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-full bg-[#F8FAF9] p-6">
        <div className="mx-auto max-w-5xl">
          <div className="flex min-h-80 items-center justify-center rounded-2xl border border-[#E4E7EC] bg-white">
            <p className="text-sm font-medium text-[#667085]">Loading admin details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !admin) {
    return (
      <div className="min-h-full bg-[#F8FAF9] p-6">
        <div className="mx-auto max-w-5xl space-y-4">
          <Link
            href="/admins"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Admins
          </Link>

          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-8 text-center">
            <h1 className="text-lg font-semibold text-[#164536]">Unable to load admin</h1>

            <p className="mt-2 text-sm text-[#667085]">
              {getErrorMessage(error, 'The requested admin could not be found.')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#F8FAF9] p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link
            href="/admins"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] transition hover:text-[#164536]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Admins
          </Link>
        </div>

        {/* Profile */}
        <section className="rounded-2xl border border-[#E4E7EC] bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {admin.profileImage?.url ? (
                <Image
                  src={admin.profileImage.url}
                  alt={admin.name}
                  width={72}
                  height={72}
                  className="h-[72px] w-[72px] rounded-full object-cover"
                />
              ) : (
                <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#E8F1EC] text-2xl font-bold text-[#1F5C45]">
                  {admin.name.charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <h1 className="text-2xl font-bold text-[#164536]">{admin.name}</h1>

                <div className="mt-1 flex items-center gap-2 text-sm text-[#667085]">
                  <Mail className="h-4 w-4" />
                  {admin.email}
                </div>
              </div>
            </div>

            <div
              className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-sm font-semibold ${
                admin.isActive ? 'bg-[#E8F1EC] text-[#1F5C45]' : 'bg-[#F6E9E7] text-[#B9827D]'
              }`}
            >
              {admin.isActive ? 'Active' : 'Inactive'}
            </div>
          </div>
        </section>

        {/* Information */}
        <section className="rounded-2xl border border-[#E4E7EC] bg-white shadow-sm">
          <div className="border-b border-[#E8EDE9] px-6 py-5">
            <h2 className="text-lg font-bold text-[#164536]">Admin Information</h2>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#98A2B3]">Name</p>
              <p className="mt-1 text-sm font-medium text-[#344054]">{admin.name}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#98A2B3]">Email</p>
              <p className="mt-1 text-sm font-medium text-[#344054]">{admin.email}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#98A2B3]">Role</p>

              <div className="mt-1 flex items-center gap-2 text-sm font-medium text-[#344054]">
                <ShieldCheck className="h-4 w-4 text-[#1F5C45]" />
                Administrator
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#98A2B3]">
                Email Verification
              </p>

              <div className="mt-1 flex items-center gap-2 text-sm font-medium">
                {admin.isEmailVerified ? (
                  <>
                    <UserCheck className="h-4 w-4 text-[#1F5C45]" />
                    <span className="text-[#1F5C45]">Verified</span>
                  </>
                ) : (
                  <>
                    <UserX className="h-4 w-4 text-[#B9827D]" />
                    <span className="text-[#B9827D]">Not verified</span>
                  </>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#98A2B3]">
                Created
              </p>

              <p className="mt-1 text-sm font-medium text-[#344054]">
                {new Date(admin.createdAt).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#98A2B3]">
                Last Updated
              </p>

              <p className="mt-1 text-sm font-medium text-[#344054]">
                {new Date(admin.updatedAt).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
        </section>

        {/* Authentication */}
        <section className="rounded-2xl border border-[#E4E7EC] bg-white shadow-sm">
          <div className="border-b border-[#E8EDE9] px-6 py-5">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#1F5C45]" />

              <h2 className="text-lg font-bold text-[#164536]">Authentication</h2>
            </div>

            <p className="mt-1 text-sm text-[#667085]">
              Authentication methods configured for this administrator.
            </p>
          </div>

          <div className="grid gap-4 p-6 sm:grid-cols-2">
            {/* Google */}
            <div className="rounded-xl border border-[#E4E7EC] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#344054]">Google</p>

                  <p className="mt-1 text-xs text-[#667085]">Google account authentication</p>
                </div>

                {admin.authentication.google ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-medium text-[#1F5C45]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Connected
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                    Not connected
                  </span>
                )}
              </div>
            </div>

            {/* Password */}
            <div className="rounded-xl border border-[#E4E7EC] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#344054]">Password</p>

                  <p className="mt-1 text-xs text-[#667085]">Local password authentication</p>
                </div>

                {admin.authentication.password ? (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-medium text-[#1F5C45]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Configured
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F6E9E7] px-2.5 py-1 text-xs font-medium text-[#B9827D]">
                    Not configured
                  </span>
                )}
              </div>

              {!admin.authentication.password && (
                <button
                  type="button"
                  onClick={() => setIsPasswordDialogOpen(true)}
                  disabled={isSettingPassword}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <KeyRound className="h-4 w-4" />
                  Set Initial Password
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Account Status */}
        {!isCurrentAdmin && (
          <section className="rounded-2xl border border-[#E4E7EC] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#164536]">Account Status</h2>

            <p className="mt-1 text-sm text-[#667085]">
              Manage whether this administrator can access the admin panel.
            </p>

            <div className="mt-5">
              {admin.isActive ? (
                <button
                  type="button"
                  onClick={handleDeactivate}
                  disabled={isUpdating}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2B9B4] bg-white px-4 py-2.5 text-sm font-semibold text-[#B9827D] transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UserX className="h-4 w-4" />
                  {isDeactivating ? 'Deactivating...' : 'Deactivate Admin'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleActivate}
                  disabled={isUpdating}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UserCheck className="h-4 w-4" />
                  {isActivating ? 'Activating...' : 'Activate Admin'}
                </button>
              )}
            </div>
          </section>
        )}

        {/* Current Admin Notice */}
        {isCurrentAdmin && (
          <section className="rounded-2xl border border-[#E4EAE6] bg-[#E8F1EC] p-5">
            <p className="text-sm font-medium text-[#164536]">
              This is your current administrator account. You cannot deactivate your own account.
            </p>
          </section>
        )}
      </div>

      {/* Set Initial Password Dialog */}
      {isPasswordDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="set-admin-password-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
            {/* Dialog Header */}
            <div className="flex items-center justify-between border-b border-[#E4E7EC] px-6 py-5">
              <div>
                <h2 id="set-admin-password-title" className="text-lg font-bold text-[#164536]">
                  Set Initial Password
                </h2>

                <p className="mt-1 text-sm text-[#667085]">
                  Create a local password for this administrator.
                </p>
              </div>

              <button
                type="button"
                onClick={closePasswordDialog}
                disabled={isSettingPassword}
                className="text-slate-400 transition hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close dialog"
              >
                ×
              </button>
            </div>

            {/* Dialog Body */}
            <div className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-2 block text-sm font-medium text-[#344054]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={isSettingPassword}
                    placeholder="Enter password"
                    className="h-11 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 pr-11 text-sm text-[#344054] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-slate-50"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    disabled={isSettingPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="mb-2 block text-sm font-medium text-[#344054]"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    id="admin-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    disabled={isSettingPassword}
                    placeholder="Confirm password"
                    className="h-11 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 pr-11 text-sm text-[#344054] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-slate-50"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((current) => !current)}
                    disabled={isSettingPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Dialog Footer */}
            <div className="flex justify-end gap-3 border-t border-[#E4E7EC] px-6 py-4">
              <button
                type="button"
                onClick={closePasswordDialog}
                disabled={isSettingPassword}
                className="rounded-lg border border-[#D0D5DD] px-4 py-2.5 text-sm font-medium text-[#344054] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSetPassword}
                disabled={isSettingPassword || !password || !confirmPassword}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <KeyRound className="h-4 w-4" />

                {isSettingPassword ? 'Setting Password...' : 'Set Password'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
