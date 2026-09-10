'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Eye } from 'lucide-react';

import type { Admin } from '../types/admin.types';

interface AdminsTableProps {
  admins: Admin[];
  onActivate: (admin: Admin) => void;
  onDeactivate: (admin: Admin) => void;
  currentAdminId?: string;
  isUpdating?: boolean;
}

export const AdminsTable = ({
  admins,
  onActivate,
  onDeactivate,
  currentAdminId,
  isUpdating = false,
}: AdminsTableProps) => {
  if (admins.length === 0) {
    return (
      <div className="flex min-h-60 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <p className="text-sm text-slate-500">No admins found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-245 text-left">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Admin
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Email
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Verification
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Created
              </th>

              <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {admins.map((admin) => {
              const isCurrentAdmin = admin.id === currentAdminId;

              return (
                <tr key={admin.id} className="transition-colors hover:bg-slate-50/70">
                  {/* Admin */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#E8F1EC]">
                        {admin.profileImage?.url ? (
                          <Image
                            src={admin.profileImage.url}
                            alt={admin.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#1F5C45]">
                            {(admin.name?.charAt(0) || '?').toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <Link
                          href={`/admins/${admin.id}`}
                          className="block truncate text-sm font-semibold text-[#164536] hover:underline"
                        >
                          {admin.name}
                        </Link>

                        {isCurrentAdmin && <span className="text-xs text-slate-500">You</span>}
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">{admin.email}</span>
                  </td>

                  {/* Verification */}
                  <td className="px-6 py-4">
                    <span
                      className={[
                        'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
                        admin.isEmailVerified
                          ? 'bg-[#E8F1EC] text-[#1F5C45]'
                          : 'bg-[#F6E9E7] text-[#B9827D]',
                      ].join(' ')}
                    >
                      {admin.isEmailVerified ? 'Verified' : 'Not verified'}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <span
                      className={[
                        'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
                        admin.isActive
                          ? 'bg-[#E8F1EC] text-[#1F5C45]'
                          : 'bg-slate-100 text-slate-600',
                      ].join(' ')}
                    >
                      {admin.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>

                  {/* Created */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-500">
                      {new Date(admin.createdAt).toLocaleDateString()}
                    </span>
                  </td>

                  {/* Actions */}
                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admins/${admin.id}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-[#E8F1EC] hover:text-[#1F5C45]"
                        aria-label={`View ${admin.name}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Link>

                      {!isCurrentAdmin && admin.isActive && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => onDeactivate(admin)}
                          className="rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Deactivate
                        </button>
                      )}

                      {!isCurrentAdmin && !admin.isActive && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => onActivate(admin)}
                          className="rounded-lg px-3 py-2 text-xs font-medium text-[#1F5C45] transition-colors hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Activate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
