'use client';

import { Pencil, MapPinned } from 'lucide-react';

import type { ShippingZone } from '../../types/shippingZone.types';

interface ShippingZoneCardProps {
  zone: ShippingZone;
  onEdit: (zone: ShippingZone) => void;
  onManageLocations: (zone: ShippingZone) => void;
}

const zoneTypeLabel: Record<ShippingZone['type'], string> = {
  INSIDE_DHAKA: 'Inside Dhaka',
  DHAKA_SUBURBAN: 'Dhaka Suburban',
  OUTSIDE_DHAKA: 'Outside Dhaka',
};

export default function ShippingZoneCard({
  zone,
  onEdit,
  onManageLocations,
}: ShippingZoneCardProps) {
  const { minDays, maxDays } = zone.estimatedDelivery;

  const estimatedDeliveryLabel =
    minDays === maxDays
      ? `${minDays} ${minDays === 1 ? 'day' : 'days'}`
      : `${minDays}-${maxDays} days`;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            {zoneTypeLabel[zone.type]}
          </p>

          <h3 className="mt-1 text-lg font-semibold text-gray-900">{zone.name}</h3>
        </div>

        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
            zone.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
          }`}
        >
          <span
            className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
              zone.isActive ? 'bg-green-500' : 'bg-gray-400'
            }`}
          />

          {zone.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Customer Delivery Charge</p>

          <p className="mt-1 text-lg font-semibold text-gray-900">
            ৳{zone.deliveryCharge.toLocaleString()}
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Estimated Delivery</p>

          <p className="mt-1 text-lg font-semibold text-gray-900">{estimatedDeliveryLabel}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onManageLocations(zone)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <MapPinned className="h-4 w-4" />
          Manage Locations
        </button>

        <button
          type="button"
          onClick={() => onEdit(zone)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#164536]"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </button>
      </div>
    </div>
  );
}
