'use client';

import { useDashboard } from '../hooks/useDashboard';
import DashboardSkeleton from './DashboardSkeleton';
import DashboardAlerts from './DashboardAlerts';
import InventoryActivity from './InventoryActivity';
import OrderStats from './OrderStatusChart';
import OverviewCards from './OverviewCards';
import RecentCustomers from './RecentCustomers';
import RecentOrders from './RecentOrders';
import RevenueChart from './RevenueChart';
import ReviewStats from './ReviewStats';

export default function DashboardPageContent() {
  const { data, isLoading, error, refetch } = useDashboard();

  /*
   * ============================================================
   * PAGE CONTAINER
   * ============================================================
   *
   * Consistent Niirola Admin page spacing:
   *
   * Mobile  : px-4 / py-5
   * Small   : px-6 / py-6
   * Large   : px-8
   * XL+     : centered with a comfortable max width
   *
   * ============================================================
   */

  const pageContainer = 'mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8';

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  if (error) {
    return (
      <main className={`${pageContainer} flex min-h-[60vh] items-center justify-center`}>
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-[#E8C9C6] bg-white p-8 text-center shadow-sm"
        >
          <div
            aria-hidden="true"
            className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F6E9E7] text-lg font-bold text-[#B9827D]"
          >
            !
          </div>

          <h1 className="text-lg font-semibold text-[#164536]">Unable to load dashboard</h1>

          <p className="mt-2 text-sm text-[#6F8075]">{error}</p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="
              mt-6
              rounded-lg
              bg-[#1F5C45]
              px-5
              py-2.5
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-[#164536]
              focus:outline-none
              focus:ring-2
              focus:ring-[#1F5C45]/30
              focus:ring-offset-2
            "
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * EMPTY / INVALID DATA
   * ============================================================
   */

  if (!data) {
    return (
      <main className={`${pageContainer} flex min-h-[60vh] items-center justify-center`}>
        <div className="text-center">
          <h1 className="text-lg font-semibold text-[#164536]">Dashboard data unavailable</h1>

          <p className="mt-2 text-sm text-[#6F8075]">Please refresh the page and try again.</p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="
              mt-5
              rounded-lg
              bg-[#1F5C45]
              px-5
              py-2.5
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-[#164536]
              focus:outline-none
              focus:ring-2
              focus:ring-[#1F5C45]/20
              focus:ring-offset-2
            "
          >
            Refresh dashboard
          </button>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * DASHBOARD
   * ============================================================
   */

  return (
    <main className={`${pageContainer} space-y-6`}>
      {/* ======================================================
          HEADER
          ====================================================== */}

      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Dashboard</h1>

          <p className="mt-1 text-sm text-[#6F8075]">
            Overview of your store performance and activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          className="
            w-fit
            rounded-lg
            border
            border-[#D4DCD6]
            bg-white
            px-4
            py-2.5
            text-sm
            font-semibold
            text-[#1F5C45]
            transition
            hover:border-[#1F5C45]
            hover:bg-[#E8F1EC]
            hover:text-[#164536]
            focus:outline-none
            focus:ring-2
            focus:ring-[#1F5C45]/20
            focus:ring-offset-2
          "
        >
          Refresh
        </button>
      </header>

      {/* ======================================================
          OVERVIEW
          ====================================================== */}

      <OverviewCards overview={data.overview} />

      {/* ======================================================
          ALERTS
          ====================================================== */}

      <DashboardAlerts overview={data.overview} />

      {/* ======================================================
          ANALYTICS
          ====================================================== */}

      <section className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <RevenueChart revenue={data.revenue} />

        <OrderStats stats={data.orderStats} />
      </section>

      {/* ======================================================
          RECENT ORDERS + CUSTOMERS
          ====================================================== */}

      <section className="grid gap-6 xl:grid-cols-2">
        <RecentOrders orders={data.recentOrders} />

        <RecentCustomers customers={data.recentCustomers} />
      </section>

      {/* ======================================================
          INVENTORY + REVIEWS
          ====================================================== */}

      <section className="grid gap-6 xl:grid-cols-2">
        <InventoryActivity activities={data.inventoryActivity} />

        <ReviewStats stats={data.reviewStats} />
      </section>
    </main>
  );
}
