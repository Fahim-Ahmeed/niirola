'use client';

import Link from 'next/link';

import { ArrowRight, CheckCircle2, Mail, ShieldCheck, UserRound } from 'lucide-react';
import Image from 'next/image';
import type { DashboardRecentCustomer } from '../types/dashboard.types';

interface RecentCustomersProps {
  customers: DashboardRecentCustomer[];
}

const formatDate = (date: string): string => {
  return new Intl.DateTimeFormat('en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
};

const getInitials = (name: string): string => {
  const words = name.trim().split(/\s+/);

  if (words.length === 0) {
    return 'U';
  }

  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase();
  }

  return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
};

export default function RecentCustomers({ customers }: RecentCustomersProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white">
      {/* Header */}

      <div className="flex items-center justify-between gap-4 border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-[#164536]">Recent Customers</h2>

          <p className="mt-1 text-xs text-[#6F8075]">Recently registered customer accounts</p>
        </div>

        <Link
          href="/customers"
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#1F5C45] transition hover:text-[#164536]"
        >
          View all
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Empty state */}

      {customers.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]">
            <UserRound size={21} />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-[#263A31]">No customers yet</h3>

          <p className="mt-1 max-w-xs text-xs leading-5 text-[#8A9990]">
            Newly registered customers will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop */}

          <div className="hidden md:block">
            <div className="divide-y divide-[#EEF1EF]">
              {customers.map((customer) => (
                <article
                  key={customer._id}
                  className="flex items-center gap-4 px-6 py-4 transition hover:bg-[#FAFBFA]"
                >
                  {/* Avatar */}

                  {customer.profileImage?.url ? (
                    <Image
                      width={40}
                      height={40}
                      src={customer.profileImage.url}
                      alt={`${customer.name} profile`}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F1EC] text-sm font-semibold text-[#1F5C45]"
                    >
                      {getInitials(customer.name)}
                    </div>
                  )}

                  {/* Customer */}

                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm font-semibold text-[#263A31]"
                      title={customer.name}
                    >
                      {customer.name}
                    </p>

                    <div className="mt-1 flex min-w-0 items-center gap-1.5">
                      <Mail size={12} className="shrink-0 text-[#9AA9A0]" />

                      <p className="truncate text-xs text-[#8A9990]" title={customer.email}>
                        {customer.email}
                      </p>
                    </div>
                  </div>

                  {/* Verification */}

                  <div className="hidden shrink-0 lg:block">
                    {customer.isEmailVerified ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-semibold text-[#1F5C45]">
                        <CheckCircle2 size={13} />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4EEDF] px-2.5 py-1 text-xs font-semibold text-[#9E7D4C]">
                        <ShieldCheck size={13} />
                        Unverified
                      </span>
                    )}
                  </div>

                  {/* Account status */}

                  <div className="hidden shrink-0 xl:block">
                    {customer.isActive ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F5C45]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45]" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B9827D]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#B9827D]" />
                        Inactive
                      </span>
                    )}
                  </div>

                  {/* Date */}

                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-[#9AA9A0]">
                      Joined
                    </p>

                    <p className="mt-1 text-xs font-medium text-[#6F8075]">
                      {formatDate(customer.createdAt)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Mobile */}

          <div className="divide-y divide-[#EEF1EF] md:hidden">
            {customers.map((customer) => (
              <article key={customer._id} className="px-5 py-4">
                <div className="flex items-start gap-3">
                  {/* Avatar */}

                  {customer.profileImage?.url ? (
                    <Image
                      width={40}
                      height={40}
                      src={customer.profileImage.url}
                      alt={`${customer.name} profile`}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F1EC] text-sm font-semibold text-[#1F5C45]"
                    >
                      {getInitials(customer.name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          className="truncate text-sm font-semibold text-[#263A31]"
                          title={customer.name}
                        >
                          {customer.name}
                        </p>

                        <p
                          className="mt-0.5 truncate text-xs text-[#8A9990]"
                          title={customer.email}
                        >
                          {customer.email}
                        </p>
                      </div>

                      {customer.isActive ? (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#1F5C45]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45]" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#B9827D]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#B9827D]" />
                          Inactive
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      {customer.isEmailVerified ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F1EC] px-2.5 py-1 text-[11px] font-semibold text-[#1F5C45]">
                          <CheckCircle2 size={12} />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4EEDF] px-2.5 py-1 text-[11px] font-semibold text-[#9E7D4C]">
                          <ShieldCheck size={12} />
                          Unverified
                        </span>
                      )}

                      <span className="text-[11px] text-[#8A9990]">
                        Joined {formatDate(customer.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
