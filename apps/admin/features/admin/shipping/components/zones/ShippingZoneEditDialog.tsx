'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

import type {
  CreateShippingZoneInput,
  ShippingZone,
  ShippingZoneType,
  UpdateShippingZoneInput,
} from '../../types/shippingZone.types';

interface ShippingZoneEditDialogProps {
  zone: ShippingZone | null;
  isOpen: boolean;
  isSaving: boolean;
  mode: 'create' | 'edit';
  onClose: () => void;
  onSave: (input: CreateShippingZoneInput | UpdateShippingZoneInput) => Promise<void>;
}

const zoneTypeOptions: {
  value: ShippingZoneType;
  label: string;
}[] = [
  {
    value: 'INSIDE_DHAKA',
    label: 'Inside Dhaka',
  },
  {
    value: 'DHAKA_SUBURBAN',
    label: 'Dhaka Suburban',
  },
  {
    value: 'OUTSIDE_DHAKA',
    label: 'Outside Dhaka',
  },
];

export default function ShippingZoneEditDialog({
  zone,
  isOpen,
  isSaving,
  mode,
  onClose,
  onSave,
}: ShippingZoneEditDialogProps) {
  const [name, setName] = useState(mode === 'edit' && zone ? zone.name : '');

  const [type, setType] = useState<ShippingZoneType>(
    mode === 'edit' && zone ? zone.type : 'INSIDE_DHAKA',
  );

  const [deliveryCharge, setDeliveryCharge] = useState(
    mode === 'edit' && zone ? String(zone.deliveryCharge) : '',
  );

  const [minDeliveryDays, setMinDeliveryDays] = useState(
    mode === 'edit' && zone ? String(zone.estimatedDelivery.minDays) : '',
  );

  const [maxDeliveryDays, setMaxDeliveryDays] = useState(
    mode === 'edit' && zone ? String(zone.estimatedDelivery.maxDays) : '',
  );

  const [isActive, setIsActive] = useState(mode === 'edit' && zone ? zone.isActive : true);

  const [formError, setFormError] = useState('');

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    setFormError('');

    const trimmedName = name.trim();
    const charge = Number(deliveryCharge);
    const minDays = Number(minDeliveryDays);
    const maxDays = Number(maxDeliveryDays);

    if (!trimmedName) {
      setFormError('Zone name is required.');
      return;
    }

    if (!Number.isFinite(charge) || charge < 0) {
      setFormError('Delivery charge must be a valid number greater than or equal to 0.');
      return;
    }

    if (!Number.isInteger(minDays) || minDays < 1) {
      setFormError('Minimum delivery days must be a whole number greater than or equal to 1.');
      return;
    }

    if (!Number.isInteger(maxDays) || maxDays < 1) {
      setFormError('Maximum delivery days must be a whole number greater than or equal to 1.');
      return;
    }

    if (maxDays < minDays) {
      setFormError('Maximum delivery days cannot be less than minimum delivery days.');
      return;
    }

    try {
      if (mode === 'create') {
        await onSave({
          name: trimmedName,
          type,
          deliveryCharge: charge,
          estimatedDelivery: {
            minDays,
            maxDays,
          },
          isActive,
        });

        return;
      }

      await onSave({
        name: trimmedName,
        deliveryCharge: charge,
        estimatedDelivery: {
          minDays,
          maxDays,
        },
        isActive,
      });
    } catch (error) {
      if (error && typeof error === 'object' && 'data' in error) {
        const apiError = error as {
          data?: {
            message?: string;
          };
        };

        setFormError(
          apiError.data?.message ??
            (mode === 'create'
              ? 'Failed to create shipping zone.'
              : 'Failed to update shipping zone.'),
        );

        return;
      }

      setFormError(
        mode === 'create' ? 'Failed to create shipping zone.' : 'Failed to update shipping zone.',
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shipping-zone-dialog-title"
        className="w-full max-w-lg rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 id="shipping-zone-dialog-title" className="text-lg font-semibold text-gray-900">
              {mode === 'create' ? 'Add Shipping Zone' : 'Edit Shipping Zone'}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {mode === 'create'
                ? 'Create a new customer delivery zone.'
                : 'Update customer delivery zone configuration.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-6">
            {mode === 'create' && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="text-sm font-medium text-amber-800">Admin guidance</p>

                <p className="mt-1 text-xs leading-5 text-amber-700">
                  Shipping zones are normally managed by the system configuration. Create a new zone
                  only when your delivery coverage or business rules require it.
                </p>
              </div>
            )}

            <div>
              <label
                htmlFor="shipping-zone-name"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Zone Name
              </label>

              <input
                id="shipping-zone-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                placeholder="e.g. Inside Dhaka"
                disabled={isSaving}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-50"
              />
            </div>

            <div>
              <label
                htmlFor="shipping-zone-type"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Zone Type
              </label>

              <select
                id="shipping-zone-type"
                value={type}
                onChange={(event) => setType(event.target.value as ShippingZoneType)}
                disabled={mode === 'edit' || isSaving}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              >
                {zoneTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              {mode === 'edit' && (
                <p className="mt-1.5 text-xs text-gray-500">
                  Zone type cannot be changed after creation.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="shipping-zone-charge"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Customer Delivery Charge
                </label>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                    ৳
                  </span>

                  <input
                    id="shipping-zone-charge"
                    type="number"
                    min="0"
                    step="0.01"
                    value={deliveryCharge}
                    onChange={(event) => setDeliveryCharge(event.target.value)}
                    placeholder="60"
                    disabled={isSaving}
                    className="w-full rounded-lg border border-gray-300 py-2.5 pl-8 pr-3 text-sm outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-50"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Estimated Delivery
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="shipping-zone-min-days"
                      className="mb-1 block text-xs text-gray-500"
                    >
                      Min Days
                    </label>

                    <input
                      id="shipping-zone-min-days"
                      type="number"
                      min="1"
                      step="1"
                      value={minDeliveryDays}
                      onChange={(event) => setMinDeliveryDays(event.target.value)}
                      placeholder="1"
                      disabled={isSaving}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-50"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="shipping-zone-max-days"
                      className="mb-1 block text-xs text-gray-500"
                    >
                      Max Days
                    </label>

                    <input
                      id="shipping-zone-max-days"
                      type="number"
                      min="1"
                      step="1"
                      value={maxDeliveryDays}
                      onChange={(event) => setMaxDeliveryDays(event.target.value)}
                      placeholder="2"
                      disabled={isSaving}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-50"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <input
                id="shipping-zone-active"
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                disabled={isSaving}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#1F5C45] focus:ring-[#1F5C45]"
              />

              <div>
                <label htmlFor="shipping-zone-active" className="text-sm font-medium text-gray-700">
                  Active
                </label>

                <p className="mt-0.5 text-xs text-gray-500">
                  Inactive zones cannot be resolved for checkout.
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-xs leading-5 text-gray-600">
                <span className="font-medium text-gray-800">Note:</span> Customer Delivery Charge is
                the amount Niirola charges the customer. It is separate from the courier&apos;s
                operational shipping cost configured in Shipping Rates.
              </p>
            </div>

            {formError && (
              <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5">
                <p className="text-sm text-red-700">{formError}</p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving
                ? mode === 'create'
                  ? 'Creating...'
                  : 'Saving...'
                : mode === 'create'
                  ? 'Create Zone'
                  : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
