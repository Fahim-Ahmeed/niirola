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
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#DCE5DF] bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DCE5DF] px-6 py-4">
          <div>
            <h2 id="shipping-zone-dialog-title" className="text-lg font-semibold text-[#164536]">
              {mode === 'create' ? 'Add Shipping Zone' : 'Edit Shipping Zone'}
            </h2>

            <p className="mt-1 text-sm text-[#64756D]">
              {mode === 'create'
                ? 'Create a new customer delivery zone.'
                : 'Update customer delivery zone configuration.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg p-2 text-[#64756D] transition hover:bg-[#F3F6F4] hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-6">
            {/* Admin Guidance */}
            {mode === 'create' && (
              <div className="rounded-lg border border-[#E7D6A8] bg-[#FFF9E8] p-3">
                <p className="text-sm font-semibold text-[#7A5B16]">Admin guidance</p>

                <p className="mt-1 text-xs leading-5 text-[#8A6A24]">
                  Shipping zones are normally managed by the system configuration. Create a new zone
                  only when your delivery coverage or business rules require it.
                </p>
              </div>
            )}

            {/* Zone Name */}
            <div>
              <label
                htmlFor="shipping-zone-name"
                className="mb-1.5 block text-sm font-semibold text-[#43564B]"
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
                className="h-11 w-full appearance-none rounded-lg border border-[#C9D6CF] bg-white px-3 text-sm font-medium text-[#164536] caret-[#1F5C45] placeholder:text-[#8A9891] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F3F6F4] disabled:text-[#8A9891]"
              />
            </div>

            {/* Zone Type */}
            <div>
              <label
                htmlFor="shipping-zone-type"
                className="mb-1.5 block text-sm font-semibold text-[#43564B]"
              >
                Zone Type
              </label>

              <select
                id="shipping-zone-type"
                value={type}
                onChange={(event) => setType(event.target.value as ShippingZoneType)}
                disabled={mode === 'edit' || isSaving}
                className="h-11 w-full appearance-none rounded-lg border border-[#C9D6CF] bg-white px-3 text-sm font-medium text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F3F6F4] disabled:text-[#8A9891]"
              >
                {zoneTypeOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-white text-[#164536]"
                  >
                    {option.label}
                  </option>
                ))}
              </select>

              {mode === 'edit' && (
                <p className="mt-1.5 text-xs text-[#64756D]">
                  Zone type cannot be changed after creation.
                </p>
              )}
            </div>

            {/* Charge + Delivery */}
            <div className="grid grid-cols-2 gap-4">
              {/* Customer Delivery Charge */}
              <div>
                <label
                  htmlFor="shipping-zone-charge"
                  className="mb-1.5 block h-5 text-sm font-semibold leading-5 text-[#43564B]"
                >
                  Customer Delivery Charge
                </label>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 z-10 -translate-y-1/2 text-sm font-semibold text-[#64756D]">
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
                    className="h-11 w-full appearance-none rounded-lg border border-[#C9D6CF] bg-white py-2.5 pl-8 pr-3 text-sm font-medium text-[#164536] caret-[#1F5C45] placeholder:text-[#8A9891] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F3F6F4] disabled:text-[#8A9891]"
                  />
                </div>
              </div>

              {/* Estimated Delivery */}
              <div>
                <div className="mb-1.5 h-5 text-sm font-semibold leading-5 text-[#43564B]">
                  Estimated Delivery
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* Min Days */}
                  <div>
                    <label
                      htmlFor="shipping-zone-min-days"
                      className="mb-1 block h-4 text-xs font-medium leading-4 text-[#64756D]"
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
                      className="h-11 w-full appearance-none rounded-lg border border-[#C9D6CF] bg-white px-3 py-2.5 text-sm font-medium text-[#164536] caret-[#1F5C45] placeholder:text-[#8A9891] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F3F6F4] disabled:text-[#8A9891]"
                    />
                  </div>

                  {/* Max Days */}
                  <div>
                    <label
                      htmlFor="shipping-zone-max-days"
                      className="mb-1 block h-4 text-xs font-medium leading-4 text-[#64756D]"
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
                      className="h-11 w-full appearance-none rounded-lg border border-[#C9D6CF] bg-white px-3 py-2.5 text-sm font-medium text-[#164536] caret-[#1F5C45] placeholder:text-[#8A9891] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F3F6F4] disabled:text-[#8A9891]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Active */}
            <div className="flex items-start gap-3">
              <input
                id="shipping-zone-active"
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                disabled={isSaving}
                className="mt-0.5 h-4 w-4 rounded border-[#C9D6CF] text-[#1F5C45] focus:ring-[#1F5C45]"
              />

              <div>
                <label
                  htmlFor="shipping-zone-active"
                  className="text-sm font-semibold text-[#43564B]"
                >
                  Active
                </label>

                <p className="mt-0.5 text-xs text-[#64756D]">
                  Inactive zones cannot be resolved for checkout.
                </p>
              </div>
            </div>

            {/* Note */}
            <div className="rounded-lg border border-[#DCE5DF] bg-[#F8FAF9] p-3">
              <p className="text-xs leading-5 text-[#64756D]">
                <span className="font-semibold text-[#43564B]">Note:</span> Customer Delivery Charge
                is the amount Niirola charges the customer. It is separate from the courier&apos;s
                operational shipping cost configured in Shipping Rates.
              </p>
            </div>

            {/* Error */}
            {formError && (
              <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5">
                <p className="text-sm font-medium text-red-700">{formError}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-[#DCE5DF] bg-[#FCFDFC] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-[#C9D6CF] bg-white px-4 py-2.5 text-sm font-semibold text-[#43564B] transition hover:bg-[#F3F6F4] hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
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
