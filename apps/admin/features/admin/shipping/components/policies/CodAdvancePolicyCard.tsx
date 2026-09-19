'use client';

import { CreditCard } from 'lucide-react';

import type {
  CodAdvancePolicy,
  CodAdvanceShippingZone,
  CodAdvanceType,
} from '../../types/shippingPolicy.types';

interface CodAdvancePolicyCardProps {
  value: CodAdvancePolicy;
  onChange: (value: CodAdvancePolicy) => void;
  disabled?: boolean;
}

const SHIPPING_ZONES: {
  value: CodAdvanceShippingZone;
  label: string;
  description: string;
}[] = [
  {
    value: 'INSIDE_DHAKA',
    label: 'Inside Dhaka',
    description: 'Customers within Dhaka city coverage.',
  },
  {
    value: 'DHAKA_SUBURBAN',
    label: 'Dhaka Suburban',
    description: 'Customers in manually configured suburban locations.',
  },
  {
    value: 'OUTSIDE_DHAKA',
    label: 'Outside Dhaka',
    description: 'Customers outside the Dhaka city coverage.',
  },
];

export default function CodAdvancePolicyCard({
  value,
  onChange,
  disabled = false,
}: CodAdvancePolicyCardProps) {
  const handleEnabledChange = (enabled: boolean) => {
    onChange({
      ...value,
      enabled,
    });
  };

  const handleZoneToggle = (zone: CodAdvanceShippingZone) => {
    const isSelected = value.shippingZones.includes(zone);

    const shippingZones = isSelected
      ? value.shippingZones.filter((item) => item !== zone)
      : [...value.shippingZones, zone];

    onChange({
      ...value,
      shippingZones,
    });
  };

  const handleTypeChange = (type: CodAdvanceType) => {
    onChange({
      ...value,
      type,
    });
  };

  const handleValueChange = (amount: number) => {
    onChange({
      ...value,
      value: amount,
    });
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      {/* ------------------------------------------------------------------ */}
      {/* Header                                                             */}
      {/* ------------------------------------------------------------------ */}

      <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F6E9E7] text-[#B9827D]">
            <CreditCard size={19} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">COD Advance</h3>

            <p className="mt-1 max-w-xl text-xs leading-5 text-gray-500">
              Require customers to pay an advance before placing eligible Cash on Delivery orders.
            </p>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Toggle                                                            */}
        {/* ---------------------------------------------------------------- */}

        <button
          type="button"
          role="switch"
          aria-checked={value.enabled}
          aria-label="Enable COD advance"
          disabled={disabled}
          onClick={() => handleEnabledChange(!value.enabled)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
            value.enabled ? 'bg-[#1F5C45]' : 'bg-gray-300'
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition ${
              value.enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Content                                                            */}
      {/* ------------------------------------------------------------------ */}

      <div className="space-y-6 px-5 py-5">
        {!value.enabled ? (
          <div className="rounded-lg bg-gray-50 px-4 py-3">
            <p className="text-sm text-gray-600">COD advance is currently disabled.</p>

            <p className="mt-1 text-xs text-gray-500">
              Customers can place eligible COD orders without an advance payment.
            </p>
          </div>
        ) : (
          <>
            {/* ------------------------------------------------------------ */}
            {/* Shipping Zones                                                */}
            {/* ------------------------------------------------------------ */}

            <div>
              <p className="text-sm font-medium text-gray-800">Applicable Shipping Zones</p>

              <p className="mt-1 text-xs text-gray-500">
                Select the shipping zones where COD advance should be required.
              </p>

              <div className="mt-3 space-y-2">
                {SHIPPING_ZONES.map((zone) => {
                  const checked = value.shippingZones.includes(zone.value);

                  return (
                    <label
                      key={zone.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                        checked
                          ? 'border-[#1F5C45] bg-[#E8F1EC]/50'
                          : 'border-gray-200 hover:border-gray-300'
                      } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => handleZoneToggle(zone.value)}
                        className="mt-0.5 h-4 w-4 rounded accent-[#1F5C45]"
                      />

                      <span>
                        <span className="block text-sm font-medium text-gray-800">
                          {zone.label}
                        </span>

                        <span className="mt-0.5 block text-xs leading-5 text-gray-500">
                          {zone.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>

              {value.shippingZones.length === 0 && (
                <p className="mt-2 text-xs font-medium text-red-600">
                  Select at least one shipping zone.
                </p>
              )}
            </div>

            {/* ------------------------------------------------------------ */}
            {/* Advance Type                                                  */}
            {/* ------------------------------------------------------------ */}

            <div>
              <p className="text-sm font-medium text-gray-800">Advance Type</p>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {/* -------------------------------------------------------- */}
                {/* Fixed                                                       */}
                {/* -------------------------------------------------------- */}

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                    value.type === 'FIXED'
                      ? 'border-[#1F5C45] bg-[#E8F1EC]/50'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
                >
                  <input
                    type="radio"
                    name="cod-advance-type"
                    value="FIXED"
                    checked={value.type === 'FIXED'}
                    disabled={disabled}
                    onChange={() => handleTypeChange('FIXED')}
                    className="mt-0.5 h-4 w-4 accent-[#1F5C45]"
                  />

                  <span>
                    <span className="block text-sm font-medium text-gray-800">Fixed Amount</span>

                    <span className="mt-0.5 block text-xs leading-5 text-gray-500">
                      Charge the same advance amount for eligible COD orders.
                    </span>
                  </span>
                </label>

                {/* -------------------------------------------------------- */}
                {/* Percentage                                                  */}
                {/* -------------------------------------------------------- */}

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                    value.type === 'PERCENTAGE'
                      ? 'border-[#1F5C45] bg-[#E8F1EC]/50'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
                >
                  <input
                    type="radio"
                    name="cod-advance-type"
                    value="PERCENTAGE"
                    checked={value.type === 'PERCENTAGE'}
                    disabled={disabled}
                    onChange={() => handleTypeChange('PERCENTAGE')}
                    className="mt-0.5 h-4 w-4 accent-[#1F5C45]"
                  />

                  <span>
                    <span className="block text-sm font-medium text-gray-800">Percentage</span>

                    <span className="mt-0.5 block text-xs leading-5 text-gray-500">
                      Calculate the advance from the final order total.
                    </span>
                  </span>
                </label>
              </div>
            </div>

            {/* ------------------------------------------------------------ */}
            {/* Advance Value                                                 */}
            {/* ------------------------------------------------------------ */}

            <div>
              <label
                htmlFor="cod-advance-value"
                className="block text-sm font-medium text-gray-800"
              >
                {value.type === 'FIXED' ? 'Advance Amount' : 'Advance Percentage'}
              </label>

              <p className="mt-1 text-xs text-gray-500">
                {value.type === 'FIXED'
                  ? 'This amount will be collected before the COD order is placed.'
                  : 'The percentage must be below 100% so a remaining COD amount is always possible.'}
              </p>

              <div className="relative mt-2 max-w-sm">
                {value.type === 'FIXED' ? (
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-medium text-gray-500">
                    ৳
                  </span>
                ) : (
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm font-medium text-gray-500">
                    %
                  </span>
                )}

                <input
                  id="cod-advance-value"
                  type="number"
                  min="0"
                  max={value.type === 'PERCENTAGE' ? 99.99 : undefined}
                  step="0.01"
                  value={value.value}
                  disabled={disabled}
                  onChange={(event) => handleValueChange(Number(event.target.value))}
                  className={`w-full rounded-lg border border-gray-300 bg-white py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-100 ${
                    value.type === 'FIXED' ? 'pl-8 pr-3' : 'pl-3 pr-8'
                  }`}
                />
              </div>

              {value.type === 'PERCENTAGE' && value.value >= 100 && (
                <p className="mt-2 text-xs font-medium text-red-600">
                  Percentage must be less than 100%.
                </p>
              )}

              {value.value <= 0 && (
                <p className="mt-2 text-xs font-medium text-red-600">
                  Advance value must be greater than 0.
                </p>
              )}
            </div>

            {/* ------------------------------------------------------------ */}
            {/* Important Note                                                */}
            {/* ------------------------------------------------------------ */}

            <div className="rounded-lg border border-[#F4EEDF] bg-[#F4EEDF]/50 px-4 py-3">
              <p className="text-xs font-semibold text-[#9E7D4C]">Important</p>

              <p className="mt-1 text-xs leading-5 text-gray-600">
                COD advance is separate from the delivery charge. Even when an order qualifies for
                free delivery, the configured COD advance can still apply.
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
