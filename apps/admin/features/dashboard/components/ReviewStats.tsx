'use client';

import Link from 'next/link';
import { CheckCircle2, Clock3, MessageSquare, Star, XCircle } from 'lucide-react';

import type { DashboardReviewStats } from '../types/dashboard.types';

interface ReviewStatsProps {
  stats: DashboardReviewStats;
}

export default function ReviewStats({ stats }: ReviewStatsProps) {
  const totalReviews = stats.pending + stats.approved + stats.rejected;

  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-[#164536]">Review Overview</h2>

          <p className="mt-1 text-xs text-[#6F8075]">Customer review moderation summary</p>
        </div>

        <Link
          href="/reviews"
          className="text-sm font-semibold text-[#1F5C45] transition hover:text-[#164536]"
        >
          View all
        </Link>
      </div>

      {/* Rating */}
      <div className="px-5 py-5 sm:px-6">
        <div className="flex items-center justify-between rounded-xl bg-[#F7F8F5] px-4 py-4">
          <div>
            <p className="text-xs font-medium text-[#6F8075]">Average rating</p>

            <div className="mt-1 flex items-center gap-2">
              <span className="text-2xl font-bold text-[#164536]">
                {stats.averageRating.toFixed(2)}
              </span>

              <div className="flex items-center gap-0.5 text-[#C5A46D]">
                <Star size={16} fill="currentColor" />
              </div>
            </div>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F4EEDF] text-[#9E7D4C]">
            <Star size={20} fill="currentColor" />
          </div>
        </div>

        {/* Review status */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {/* Pending */}
          <div className="rounded-xl border border-[#E1E7E2] p-3">
            <div className="flex items-center gap-2 text-[#9E7D4C]">
              <Clock3 size={15} />

              <span className="text-[11px] font-semibold">Pending</span>
            </div>

            <p className="mt-2 text-xl font-bold text-[#263A31]">{stats.pending}</p>
          </div>

          {/* Approved */}
          <div className="rounded-xl border border-[#E1E7E2] p-3">
            <div className="flex items-center gap-2 text-[#1F5C45]">
              <CheckCircle2 size={15} />

              <span className="text-[11px] font-semibold">Approved</span>
            </div>

            <p className="mt-2 text-xl font-bold text-[#263A31]">{stats.approved}</p>
          </div>

          {/* Rejected */}
          <div className="rounded-xl border border-[#E1E7E2] p-3">
            <div className="flex items-center gap-2 text-[#B9827D]">
              <XCircle size={15} />

              <span className="text-[11px] font-semibold">Rejected</span>
            </div>

            <p className="mt-2 text-xl font-bold text-[#263A31]">{stats.rejected}</p>
          </div>
        </div>

        {/* Total */}
        <div className="mt-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-[#6F8075]">
            <MessageSquare size={14} />

            <span>Total reviews</span>
          </div>

          <span className="font-semibold text-[#263A31]">{totalReviews}</span>
        </div>
      </div>
    </section>
  );
}
