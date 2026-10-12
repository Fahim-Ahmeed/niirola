'use client';

import { useState } from 'react';
import { CirclePlus, Pencil, RefreshCw, Search, Trash2 } from 'lucide-react';

import { useGetCourierProvidersQuery } from '../../api/courierProviderApi';
import { useGetShippingZonesQuery } from '../../api/shippingZoneApi';
import {
  useDeleteShippingRateMutation,
  useToggleShippingRateStatusMutation,
} from '../../api/shippingRateApi';
import { useShippingRates } from '../../hooks/useShippingRates';

import type { ShippingRate, ShippingRateFilters } from '../../types/shippingRate.types';

import ShippingRateFormDialog from './ShippingRateFormDialog';

function getReference<T extends { _id: string }>(value: string | T): string {
  return typeof value === 'string' ? value : value._id;
}

function getReferenceName(
  value: string | { _id: string; name: string; code?: string },
  fallback: string,
): string {
  if (typeof value === 'string') return fallback;
  return value.code ? `${value.name} (${value.code})` : value.name;
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data;

    if (data && typeof data === 'object' && 'message' in data) {
      const message = data.message;
      if (typeof message === 'string') return message;
    }
  }

  return 'Something went wrong. Please try again.';
}

function formatMoney(value: number): string {
  return `৳${value.toLocaleString('en-BD', {
    maximumFractionDigits: 2,
  })}`;
}

export default function ShippingRateManager() {
  const [filters, setFilters] = useState<ShippingRateFilters>({});
  const [search, setSearch] = useState('');
  const [selectedRate, setSelectedRate] = useState<ShippingRate | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { rates, isLoading, isFetching, isError, error, refetch } = useShippingRates(filters);

  const { data: providersResponse } = useGetCourierProvidersQuery();
  const { data: zonesResponse } = useGetShippingZonesQuery();

  const [deleteRate, deleteState] = useDeleteShippingRateMutation();
  const [toggleRateStatus, toggleState] = useToggleShippingRateStatusMutation();

  const providers = providersResponse?.data ?? [];
  const zones = zonesResponse?.data ?? [];

  const providerNames = new Map(
    providers.map((provider) => [provider._id, `${provider.name} (${provider.code})`]),
  );

  const zoneNames = new Map(zones.map((zone) => [zone._id, zone.name]));

  const filteredRates = rates.filter((rate) => {
    const courierId = getReference(rate.courierProvider);
    const zoneId = getReference(rate.shippingZone);

    const searchableText = [
      getReferenceName(rate.courierProvider, providerNames.get(courierId) ?? 'Unknown courier'),
      getReferenceName(rate.shippingZone, zoneNames.get(zoneId) ?? 'Unknown zone'),
      String(rate.minWeight),
      String(rate.maxWeight),
      String(rate.baseCost),
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(search.trim().toLowerCase());
  });

  function openCreateDialog() {
    setSelectedRate(null);
    setFeedback(null);
    setDialogOpen(true);
  }

  function openEditDialog(rate: ShippingRate) {
    setSelectedRate(rate);
    setFeedback(null);
    setDialogOpen(true);
  }

  function handleSaved(message: string) {
    setDialogOpen(false);
    setSelectedRate(null);
    setFeedback({ type: 'success', message });
  }

  async function handleToggle(rate: ShippingRate) {
    setFeedback(null);

    try {
      await toggleRateStatus({
        rateId: rate._id,
        data: { isActive: !rate.isActive },
      }).unwrap();

      setFeedback({
        type: 'success',
        message: `Shipping rate ${rate.isActive ? 'deactivated' : 'activated'} successfully.`,
      });
    } catch (error) {
      setFeedback({ type: 'error', message: getErrorMessage(error) });
    }
  }

  async function handleDelete(rate: ShippingRate) {
    const courierId = getReference(rate.courierProvider);
    const zoneId = getReference(rate.shippingZone);

    const courierName = providerNames.get(courierId) ?? 'this courier';
    const zoneName = zoneNames.get(zoneId) ?? 'this zone';

    const confirmed = window.confirm(
      `Delete the shipping rate for ${courierName} in ${zoneName} (${rate.minWeight}–${rate.maxWeight} kg)? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setFeedback(null);

    try {
      await deleteRate(rate._id).unwrap();
      setFeedback({
        type: 'success',
        message: 'Shipping rate deleted successfully.',
      });
    } catch (error) {
      setFeedback({ type: 'error', message: getErrorMessage(error) });
    }
  }

  const selectClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/15';

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Shipping Rates</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-500">
            Manage courier operating costs by shipping zone and package weight. These rates are
            separate from customer delivery charges.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDialog}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536]"
        >
          <CirclePlus size={18} />
          Add Rate
        </button>
      </header>

      {feedback && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-medium underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
            Search
          </span>
          <span className="relative block">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Courier, zone, weight..."
              className={`${selectClass} pl-9`}
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
            Courier provider
          </span>
          <select
            value={filters.courierProviderId ?? ''}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                courierProviderId: event.target.value || undefined,
              }))
            }
            className={selectClass}
          >
            <option value="">All couriers</option>
            {providers.map((provider) => (
              <option key={provider._id} value={provider._id}>
                {provider.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
            Shipping zone
          </span>
          <select
            value={filters.shippingZoneId ?? ''}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                shippingZoneId: event.target.value || undefined,
              }))
            }
            className={selectClass}
          >
            <option value="">All zones</option>
            {zones.map((zone) => (
              <option key={zone._id} value={zone._id}>
                {zone.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
            Status
          </span>
          <select
            value={
              filters.isActive === undefined ? 'all' : filters.isActive ? 'active' : 'inactive'
            }
            onChange={(event) => {
              const value = event.target.value;

              setFilters((current) => ({
                ...current,
                isActive: value === 'all' ? undefined : value === 'active',
              }));
            }}
            className={selectClass}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>

        <div className="flex items-end sm:col-span-2 lg:col-span-4">
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilters({});
            }}
            className="text-sm font-medium text-[#1F5C45] hover:underline"
          >
            Clear filters
          </button>
        </div>
      </div>

      {isError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{getErrorMessage(error)}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 font-semibold"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 sm:px-5">
          <div>
            <h3 className="font-semibold text-gray-900">Configured rates</h3>
            <p className="mt-0.5 text-xs text-gray-500">
              {filteredRates.length} rate{filteredRates.length === 1 ? '' : 's'} shown
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh shipping rates"
            className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5" aria-label="Loading shipping rates">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-14 animate-pulse rounded-lg bg-gray-100" />
            ))}
          </div>
        ) : !isError && filteredRates.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]">
              <CirclePlus size={22} />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              {rates.length === 0 ? 'No shipping rates yet' : 'No matching rates'}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-gray-500">
              {rates.length === 0
                ? 'Add a courier rate to configure operational costs for a shipping zone and weight range.'
                : 'Try changing your search or filters to find a configured rate.'}
            </p>
            {rates.length === 0 && (
              <button
                type="button"
                onClick={openCreateDialog}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#164536]"
              >
                <CirclePlus size={17} />
                Add your first rate
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Courier / Zone</th>
                  <th className="px-5 py-3 font-semibold">Weight range</th>
                  <th className="px-5 py-3 font-semibold">Base cost</th>
                  <th className="px-5 py-3 font-semibold">Extra weight</th>
                  <th className="px-5 py-3 font-semibold">COD fee</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredRates.map((rate) => {
                  const courierId = getReference(rate.courierProvider);
                  const zoneId = getReference(rate.shippingZone);

                  const courierName = getReferenceName(
                    rate.courierProvider,
                    providerNames.get(courierId) ?? 'Unknown courier',
                  );

                  const zoneName = getReferenceName(
                    rate.shippingZone,
                    zoneNames.get(zoneId) ?? 'Unknown zone',
                  );

                  return (
                    <tr key={rate._id} className="transition hover:bg-gray-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">{courierName}</p>
                        <p className="mt-1 text-xs text-gray-500">{zoneName}</p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                        {rate.minWeight}–{rate.maxWeight} kg
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                        {formatMoney(rate.baseCost)}
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {rate.additionalWeightStep != null && rate.additionalWeightCost != null ? (
                          <span>
                            {formatMoney(rate.additionalWeightCost)}
                            <span className="block text-xs text-gray-500">
                              per {rate.additionalWeightStep} kg step
                            </span>
                          </span>
                        ) : (
                          <span className="text-gray-400">Not configured</span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                        {rate.codFeePercent}%
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            rate.isActive
                              ? 'bg-green-50 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {rate.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEditDialog(rate)}
                            title="Edit rate"
                            aria-label={`Edit rate for ${courierName} in ${zoneName}`}
                            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 hover:text-[#1F5C45]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleToggle(rate)}
                            disabled={toggleState.isLoading}
                            title={rate.isActive ? 'Deactivate rate' : 'Activate rate'}
                            className="rounded-lg px-2.5 py-2 text-xs font-semibold text-[#1F5C45] hover:bg-[#E8F1EC] disabled:opacity-50"
                          >
                            {rate.isActive ? 'Deactivate' : 'Activate'}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDelete(rate)}
                            disabled={deleteState.isLoading}
                            title="Delete rate"
                            aria-label={`Delete rate for ${courierName} in ${zoneName}`}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {dialogOpen && (
        <ShippingRateFormDialog
          key={selectedRate?._id ?? 'new-shipping-rate'}
          open={dialogOpen}
          rate={selectedRate}
          onClose={() => setDialogOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </section>
  );
}
