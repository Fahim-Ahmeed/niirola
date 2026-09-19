'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

import { useShippingZones } from '../../hooks/useShippingZones';

import type {
  CreateShippingZoneInput,
  ShippingZone,
  UpdateShippingZoneInput,
} from '../../types/shippingZone.types';

import ShippingZoneCard from './ShippingZoneCard';
import ShippingZoneEditDialog from './ShippingZoneEditDialog';

interface ShippingZoneListProps {
  onManageLocations: (zone: ShippingZone, zones: ShippingZone[]) => void;
}

const zoneOrder: ShippingZone['type'][] = ['INSIDE_DHAKA', 'DHAKA_SUBURBAN', 'OUTSIDE_DHAKA'];

export default function ShippingZoneList({ onManageLocations }: ShippingZoneListProps) {
  const {
    zones,
    isLoading,
    isFetching,
    isError,
    createShippingZone,
    updateShippingZone,
    isCreating,
    isUpdating,
  } = useShippingZones();

  const [editingZone, setEditingZone] = useState<ShippingZone | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const orderedZones = [...zones].sort(
    (a, b) => zoneOrder.indexOf(a.type) - zoneOrder.indexOf(b.type),
  );

  const handleCreate = async (input: CreateShippingZoneInput | UpdateShippingZoneInput) => {
    if (!('type' in input)) {
      return;
    }

    await createShippingZone(input);

    setIsCreateOpen(false);
  };

  const handleUpdate = async (input: CreateShippingZoneInput | UpdateShippingZoneInput) => {
    if (!editingZone) {
      return;
    }

    await updateShippingZone(editingZone._id, input);

    setEditingZone(null);
  };

  if (isLoading) {
    return (
      <div className="grid gap-5 lg:grid-cols-3">
        {zoneOrder.map((zoneType) => (
          <div
            key={zoneType}
            className="h-64 animate-pulse rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="h-4 w-24 rounded bg-gray-200" />

            <div className="mt-3 h-6 w-40 rounded bg-gray-200" />

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="h-20 rounded-lg bg-gray-100" />
              <div className="h-20 rounded-lg bg-gray-100" />
            </div>

            <div className="mt-5 flex gap-2">
              <div className="h-10 w-36 rounded-lg bg-gray-200" />
              <div className="h-10 w-20 rounded-lg bg-gray-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm font-medium text-red-700">Failed to load shipping zones.</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#164536]"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Shipping Zones</h2>

            <p className="mt-1 text-sm text-gray-500">
              Configure customer-facing delivery charges and delivery coverage.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536]"
          >
            <Plus className="h-4 w-4" />
            Add Zone
          </button>
        </div>

        {isFetching && !isLoading && (
          <div className="text-right text-xs text-gray-500">Updating...</div>
        )}

        {!zones.length ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-medium text-gray-900">No shipping zones configured.</p>

            <p className="mt-1 text-sm text-gray-500">
              Create a shipping zone to configure customer delivery coverage.
            </p>

            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536]"
            >
              <Plus className="h-4 w-4" />
              Add Zone
            </button>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            {orderedZones.map((zone) => (
              <ShippingZoneCard
                key={zone._id}
                zone={zone}
                onEdit={setEditingZone}
                onManageLocations={() => onManageLocations(zone, orderedZones)}
              />
            ))}
          </div>
        )}
      </div>

      <ShippingZoneEditDialog
        key={`create-${isCreateOpen}`}
        zone={null}
        isOpen={isCreateOpen}
        isSaving={isCreating}
        mode="create"
        onClose={() => setIsCreateOpen(false)}
        onSave={handleCreate}
      />

      <ShippingZoneEditDialog
        key={editingZone?._id ?? 'edit-empty'}
        zone={editingZone}
        isOpen={Boolean(editingZone)}
        isSaving={isUpdating}
        mode="edit"
        onClose={() => setEditingZone(null)}
        onSave={handleUpdate}
      />
    </>
  );
}
