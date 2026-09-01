import { AlertTriangle, ClipboardList, MessageSquareWarning, PackageX } from 'lucide-react';

import type { DashboardOverview } from '../types/dashboard.types';

interface DashboardAlertsProps {
  overview: DashboardOverview;
}

interface AlertItem {
  title: string;
  description: string;
  count: number;
  icon: typeof AlertTriangle;
  tone: 'warning' | 'danger' | 'info';
}

const toneClasses = {
  warning: {
    container: 'border-[#E8D9B8] bg-[#FDF9F0]',
    icon: 'bg-[#F4EEDF] text-[#9E7D4C]',
    count: 'text-[#9E7D4C]',
  },
  danger: {
    container: 'border-red-200 bg-red-50',
    icon: 'bg-red-100 text-red-600',
    count: 'text-red-600',
  },
  info: {
    container: 'border-[#D7E3DD] bg-[#F5F9F6]',
    icon: 'bg-[#E8F1EC] text-[#1F5C45]',
    count: 'text-[#1F5C45]',
  },
};

export default function DashboardAlerts({ overview }: DashboardAlertsProps) {
  const alerts: AlertItem[] = [
    {
      title: 'Pending Orders',
      description: 'Orders waiting for confirmation',
      count: overview.pendingOrders,
      icon: ClipboardList,
      tone: 'info',
    },
    {
      title: 'Low Stock',
      description: 'Variants approaching stock threshold',
      count: overview.lowStockVariants,
      icon: AlertTriangle,
      tone: 'warning',
    },
    {
      title: 'Out of Stock',
      description: 'Active variants with no stock',
      count: overview.outOfStockVariants,
      icon: PackageX,
      tone: 'danger',
    },
    {
      title: 'Pending Reviews',
      description: 'Reviews waiting for moderation',
      count: overview.pendingReviews,
      icon: MessageSquareWarning,
      tone: 'warning',
    },
  ];

  return (
    <section aria-labelledby="dashboard-alerts-heading">
      <div className="mb-4">
        <h2 id="dashboard-alerts-heading" className="text-lg font-semibold text-[#164536]">
          Action summary
        </h2>

        <p className="mt-1 text-sm text-[#6F8075]">Items that may require your attention.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {alerts.map((alert) => {
          const Icon = alert.icon;
          const classes = toneClasses[alert.tone];

          return (
            <article key={alert.title} className={`rounded-2xl border p-5 ${classes.container}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#263A31]">{alert.title}</p>

                  <p className="mt-1 text-xs leading-5 text-[#6F8075]">{alert.description}</p>
                </div>

                <div
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${classes.icon}`}
                >
                  <Icon size={19} strokeWidth={2} />
                </div>
              </div>

              <p className={`mt-4 text-2xl font-bold tracking-tight ${classes.count}`}>
                {alert.count.toLocaleString('en-BD')}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
