'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { DashboardRevenuePoint } from '../types/dashboard.types';

interface RevenueChartProps {
  revenue: DashboardRevenuePoint[];
}

interface RevenueTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
    payload?: DashboardRevenuePoint;
  }>;
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (date: string): string => {
  const parsedDate = new Date(`${date}T00:00:00`);

  return new Intl.DateTimeFormat('en-BD', {
    day: '2-digit',
    month: 'short',
  }).format(parsedDate);
};

const CustomTooltip = ({ active, payload }: RevenueTooltipProps) => {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0]?.payload;

  if (!item) {
    return null;
  }

  return (
    <div className="rounded-xl border border-[#E1E7E2] bg-white px-4 py-3 shadow-lg">
      <p className="text-xs font-medium text-[#6F8075]">{formatDate(item.date)}</p>

      <p className="mt-1 text-sm font-bold text-[#164536]">{formatCurrency(item.revenue)}</p>
    </div>
  );
};

export default function RevenueChart({ revenue }: RevenueChartProps) {
  const totalRevenue = revenue.reduce((total, item) => total + item.revenue, 0);

  const averageRevenue = revenue.length > 0 ? totalRevenue / revenue.length : 0;

  const hasRevenue = revenue.some((item) => item.revenue > 0);

  return (
    <section
      aria-labelledby="revenue-chart-heading"
      className="rounded-2xl border border-[#E1E7E2] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="revenue-chart-heading" className="text-lg font-semibold text-[#164536]">
            Revenue overview
          </h2>

          <p className="mt-1 text-sm text-[#6F8075]">Revenue performance over the last 30 days.</p>
        </div>

        <div className="shrink-0">
          <p className="text-xs font-medium text-[#8A9990]">30-day revenue</p>

          <p className="mt-1 text-xl font-bold text-[#1F5C45]">{formatCurrency(totalRevenue)}</p>
        </div>
      </div>

      <div className="mt-6">
        {hasRevenue ? (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={revenue}
                margin={{
                  top: 10,
                  right: 10,
                  left: 0,
                  bottom: 0,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8ECE9" />

                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  tick={{
                    fontSize: 11,
                    fill: '#8A9990',
                  }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={24}
                />

                <YAxis
                  tick={{
                    fontSize: 11,
                    fill: '#8A9990',
                  }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value: number) =>
                    value >= 1000 ? `৳${Math.round(value / 1000)}k` : `৳${value}`
                  }
                  width={52}
                />

                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{
                    stroke: '#D4DCD6',
                    strokeDasharray: '4 4',
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#1F5C45"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{
                    r: 5,
                    strokeWidth: 2,
                    fill: '#FFFFFF',
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-[320px] items-center justify-center rounded-xl bg-[#F7F9F7]">
            <div className="text-center">
              <p className="text-sm font-semibold text-[#263A31]">No revenue recorded</p>

              <p className="mt-1 text-xs text-[#8A9990]">
                Revenue data will appear here once successful payments are recorded.
              </p>
            </div>
          </div>
        )}
      </div>

      {hasRevenue ? (
        <div className="mt-4 flex items-center justify-between border-t border-[#EEF1EF] pt-4">
          <p className="text-xs text-[#8A9990]">Average daily revenue</p>

          <p className="text-sm font-semibold text-[#263A31]">{formatCurrency(averageRevenue)}</p>
        </div>
      ) : null}
    </section>
  );
}
