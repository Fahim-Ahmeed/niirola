'use client';

import { useState } from 'react';
import { AlertTriangle, Check, Loader2, Settings2, Zap } from 'lucide-react';
import { toast } from 'sonner';

import { useShippingAssignment } from '../../hooks/useShippingAssignment';

import type { ShippingAssignmentMode } from '../../types/shippingAssignment.types';

const MODE_OPTIONS: Array<{
  value: ShippingAssignmentMode;
  title: string;
  description: string;
}> = [
  {
    value: 'MANUAL',
    title: 'Manual Assignment',
    description: 'Admins choose the courier and shipping rate for each eligible order.',
  },
  {
    value: 'AUTO',
    title: 'Automatic Assignment',
    description:
      'Confirmed eligible orders can be automatically assigned through the courier selection engine.',
  },
];

export default function ShippingAssignmentSettings() {
  const { settings, isLoading, isFetching, isError, updateSettings, isUpdating } =
    useShippingAssignment();

  const [selectedMode, setSelectedMode] = useState<ShippingAssignmentMode | null>(null);

  const currentMode = settings?.mode ?? 'MANUAL';
  const effectiveSelectedMode = selectedMode ?? currentMode;

  const hasChanges = effectiveSelectedMode !== currentMode;

  const handleSave = async () => {
    if (!hasChanges || isUpdating) {
      return;
    }

    try {
      const response = await updateSettings({
        mode: effectiveSelectedMode,
      }).unwrap();

      toast.success(
        effectiveSelectedMode === 'AUTO'
          ? 'Automatic shipping assignment enabled.'
          : 'Manual shipping assignment enabled.',
      );

      setSelectedMode(response.data.mode);
    } catch {
      toast.error('Failed to update shipping assignment settings.');
    }
  };

  if (isLoading) {
    return (
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
            <Settings2 size={18} />
          </div>

          <div>
            <div className="h-4 w-44 animate-pulse rounded bg-gray-200" />
            <div className="mt-2 h-3 w-72 animate-pulse rounded bg-gray-100" />
          </div>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-2">
          <div className="h-32 animate-pulse rounded-xl bg-gray-100" />
          <div className="h-32 animate-pulse rounded-xl bg-gray-100" />
        </div>
      </section>
    );
  }

  if (isError || !settings) {
    return (
      <section className="rounded-xl border border-red-200 bg-white shadow-sm">
        <div className="flex items-start gap-3 p-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
            <AlertTriangle size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Shipping assignment settings unavailable
            </h2>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              The current global shipping assignment mode could not be loaded. Please refresh the
              page and try again.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-100 px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
              <Settings2 size={18} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-gray-900">Global Shipping Assignment</h2>

              <p className="mt-1 max-w-2xl text-xs leading-5 text-gray-500">
                Choose whether confirmed orders are assigned to couriers manually by an admin or
                automatically through the shipping assignment engine.
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              currentMode === 'AUTO' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {currentMode === 'AUTO' ? 'Automatic' : 'Manual'}
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="grid gap-4 md:grid-cols-2">
          {MODE_OPTIONS.map((option) => {
            const isSelected = effectiveSelectedMode === option.value;
            const isAuto = option.value === 'AUTO';

            return (
              <button
                key={option.value}
                type="button"
                disabled={isUpdating}
                onClick={() => setSelectedMode(option.value)}
                className={`relative rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-[#1F5C45] bg-[#E8F1EC]/60 shadow-sm'
                    : 'border-gray-200 bg-white hover:border-[#9BBEAD] hover:bg-gray-50'
                } ${isUpdating ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        isSelected ? 'bg-[#1F5C45] text-white' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {isAuto ? <Zap size={18} /> : <Settings2 size={18} />}
                    </div>

                    <div>
                      <h3
                        className={`text-sm font-semibold ${
                          isSelected ? 'text-[#164536]' : 'text-gray-900'
                        }`}
                      >
                        {option.title}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-gray-500">{option.description}</p>
                    </div>
                  </div>

                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? 'border-[#1F5C45] bg-[#1F5C45] text-white'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check size={13} strokeWidth={3} />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {effectiveSelectedMode === 'AUTO' && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <div className="flex items-start gap-3">
              <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-600" />

              <div>
                <p className="text-xs font-semibold text-amber-800">
                  Automatic assignment is enabled
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-700">
                  Newly confirmed eligible orders may automatically enter courier selection and
                  shipment booking. Make sure the required courier providers, credentials and
                  shipping rates are configured before enabling this mode.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {hasChanges ? (
              <p className="text-xs text-gray-500">You have unsaved shipping assignment changes.</p>
            ) : (
              <p className="text-xs text-gray-400">
                Current mode: {currentMode === 'AUTO' ? 'Automatic' : 'Manual'}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!hasChanges || isUpdating}
            onClick={handleSave}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              !hasChanges || isUpdating
                ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                : 'bg-[#1F5C45] text-white hover:bg-[#164536]'
            }`}
          >
            {isUpdating && <Loader2 size={16} className="animate-spin" />}

            {isUpdating ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {isFetching && !isUpdating && (
          <p className="mt-3 text-right text-[11px] text-gray-400">Refreshing settings...</p>
        )}
      </div>
    </section>
  );
}
