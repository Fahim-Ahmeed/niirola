import {
  AlertTriangle,
  CircleDollarSign,
  ClipboardList,
  MessageSquareText,
  Package,
  Users,
} from 'lucide-react';

import type { DashboardOverview } from '../types/dashboard.types';

interface OverviewCardsProps {
  overview: DashboardOverview;
}

interface OverviewCard {
  title: string;
  value: string;
  description: string;
  icon: typeof CircleDollarSign;
  iconClassName: string;
  iconBackgroundClassName: string;
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(amount);
};

const createPrimaryCards = (overview: DashboardOverview): OverviewCard[] => [
  {
    title: 'Total Revenue',
    value: formatCurrency(overview.totalRevenue),
    description: 'From successful payments',
    icon: CircleDollarSign,
    iconClassName: 'text-[#1F5C45]',
    iconBackgroundClassName: 'bg-[#E8F1EC]',
  },
  {
    title: 'Total Orders',
    value: overview.totalOrders.toLocaleString('en-BD'),
    description: `${overview.pendingOrders.toLocaleString('en-BD')} pending`,
    icon: ClipboardList,
    iconClassName: 'text-[#1F5C45]',
    iconBackgroundClassName: 'bg-[#E8F1EC]',
  },
  {
    title: 'Total Customers',
    value: overview.totalCustomers.toLocaleString('en-BD'),
    description: 'Active customers',
    icon: Users,
    iconClassName: 'text-[#1F5C45]',
    iconBackgroundClassName: 'bg-[#E8F1EC]',
  },
  {
    title: 'Total Products',
    value: overview.totalProducts.toLocaleString('en-BD'),
    description: `${overview.activeProducts.toLocaleString('en-BD')} active`,
    icon: Package,
    iconClassName: 'text-[#1F5C45]',
    iconBackgroundClassName: 'bg-[#E8F1EC]',
  },
];

export default function OverviewCards({ overview }: OverviewCardsProps) {
  const primaryCards = createPrimaryCards(overview);

  const operationalCards = [
    {
      title: 'Low Stock',
      value: overview.lowStockVariants.toLocaleString('en-BD'),
      description: 'Variants need attention',
      icon: AlertTriangle,
      className:
        overview.lowStockVariants > 0
          ? 'border-[#E7D7B5] bg-[#FFFCF5]'
          : 'border-[#E1E7E2] bg-white',
      iconClassName:
        overview.lowStockVariants > 0
          ? 'bg-[#F4EEDF] text-[#9E7D4C]'
          : 'bg-[#F1F4F2] text-[#6F8075]',
    },
    {
      title: 'Out of Stock',
      value: overview.outOfStockVariants.toLocaleString('en-BD'),
      description: 'Variants unavailable',
      icon: Package,
      className:
        overview.outOfStockVariants > 0
          ? 'border-red-200 bg-red-50/30'
          : 'border-[#E1E7E2] bg-white',
      iconClassName:
        overview.outOfStockVariants > 0 ? 'bg-red-100 text-red-600' : 'bg-[#F1F4F2] text-[#6F8075]',
    },
    {
      title: 'Pending Orders',
      value: overview.pendingOrders.toLocaleString('en-BD'),
      description: 'Orders awaiting action',
      icon: ClipboardList,
      className:
        overview.pendingOrders > 0 ? 'border-[#E7D7B5] bg-[#FFFCF5]' : 'border-[#E1E7E2] bg-white',
      iconClassName:
        overview.pendingOrders > 0 ? 'bg-[#F4EEDF] text-[#9E7D4C]' : 'bg-[#F1F4F2] text-[#6F8075]',
    },
    {
      title: 'Pending Reviews',
      value: overview.pendingReviews.toLocaleString('en-BD'),
      description: 'Reviews awaiting moderation',
      icon: MessageSquareText,
      className:
        overview.pendingReviews > 0 ? 'border-[#E5C8C4] bg-[#FFF9F8]' : 'border-[#E1E7E2] bg-white',
      iconClassName:
        overview.pendingReviews > 0 ? 'bg-[#F6E9E7] text-[#B9827D]' : 'bg-[#F1F4F2] text-[#6F8075]',
    },
  ];

  return (
    <section aria-labelledby="dashboard-overview-heading" className="space-y-4">
      <h2 id="dashboard-overview-heading" className="sr-only">
        Dashboard overview
      </h2>

      {/* Primary metrics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.title}
              className="rounded-2xl border border-[#E1E7E2] bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#6F8075]">{card.title}</p>

                  <p
                    className="mt-2 truncate text-2xl font-bold tracking-tight text-[#164536]"
                    title={card.value}
                  >
                    {card.value}
                  </p>

                  <p className="mt-1 text-xs text-[#8A9990]">{card.description}</p>
                </div>

                <div
                  aria-hidden="true"
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconBackgroundClassName} ${card.iconClassName}`}
                >
                  <Icon size={21} strokeWidth={2} />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Operational metrics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {operationalCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.title}
              className={`rounded-2xl border p-4 shadow-sm transition-shadow duration-200 hover:shadow-md ${card.className}`}
            >
              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconClassName}`}
                >
                  <Icon size={19} strokeWidth={2} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#6F8075]">{card.title}</p>

                  <p className="mt-0.5 text-xl font-bold text-[#164536]">{card.value}</p>
                </div>
              </div>

              <p className="mt-3 text-xs text-[#8A9990]">{card.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
