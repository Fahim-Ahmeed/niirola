'use client';

import { Gift } from 'lucide-react';

import type {
  FreeDeliveryPolicy,
  ShippingPolicyThresholdBasedOn,
} from '../../types/shippingPolicy.types';

interface FreeDeliveryPolicyCardProps {
  value: FreeDeliveryPolicy;
  onChange: (value: FreeDeliveryPolicy) => void;
  disabled?: boolean;
}

export default function FreeDeliveryPolicyCard({
  value,
  onChange,
  disabled = false,
}: FreeDeliveryPolicyCardProps) {
  const handleEnabledChange = (enabled: boolean) => {
    onChange({
      ...value,
      enabled,
    });
  };

  const handleThresholdChange = (thresholdAmount: number) => {
    onChange({
      ...value,
      thresholdAmount,
    });
  };

  const handleThresholdBasedOnChange = (thresholdBasedOn: ShippingPolicyThresholdBasedOn) => {
    onChange({
      ...value,
      thresholdBasedOn,
    });
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      {/* ------------------------------------------------------------------ */}
      {/* Header                                                             */}
      {/* ------------------------------------------------------------------ */}

      <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
            <Gift size={19} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Free Delivery</h3>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Automatically waive the customer delivery charge when the order reaches the configured
              minimum amount.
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
          aria-label="Enable free delivery"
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

      <div className="space-y-5 px-5 py-5">
        {!value.enabled ? (
          <div className="rounded-lg bg-gray-50 px-4 py-3">
            <p className="text-sm text-gray-600">Free delivery is currently disabled.</p>

            <p className="mt-1 text-xs text-gray-500">
              Customers will be charged the applicable shipping rate.
            </p>
          </div>
        ) : (
          <>
            {/* ------------------------------------------------------------ */}
            {/* Threshold Amount                                             */}
            {/* ------------------------------------------------------------ */}

            <div>
              <label
                htmlFor="free-delivery-threshold"
                className="block text-sm font-medium text-gray-800"
              >
                Minimum Order Amount
              </label>

              <p className="mt-1 text-xs text-gray-500">
                Customers must reach this amount to qualify for free delivery.
              </p>

              <div className="relative mt-2 max-w-sm">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-medium text-gray-500">
                  ৳
                </span>

                <input
                  id="free-delivery-threshold"
                  type="number"
                  min="0"
                  step="0.01"
                  value={value.thresholdAmount}
                  disabled={disabled}
                  onChange={(event) => handleThresholdChange(Number(event.target.value))}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-8 pr-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-gray-100"
                />
              </div>
            </div>

            {/* ------------------------------------------------------------ */}
            {/* Threshold Based On                                            */}
            {/* ------------------------------------------------------------ */}

            <div>
              <p className="text-sm font-medium text-gray-800">Calculate Threshold Based On</p>

              <p className="mt-1 text-xs text-gray-500">
                Choose which order amount should be used to determine free delivery eligibility.
              </p>

              <div className="mt-3 space-y-3">
                {/* -------------------------------------------------------- */}
                {/* Subtotal                                                   */}
                {/* -------------------------------------------------------- */}

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                    value.thresholdBasedOn === 'SUBTOTAL'
                      ? 'border-[#1F5C45] bg-[#E8F1EC]/50'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
                >
                  <input
                    type="radio"
                    name="free-delivery-threshold-based-on"
                    value="SUBTOTAL"
                    checked={value.thresholdBasedOn === 'SUBTOTAL'}
                    disabled={disabled}
                    onChange={() => handleThresholdBasedOnChange('SUBTOTAL')}
                    className="mt-0.5 h-4 w-4 accent-[#1F5C45]"
                  />

                  <span>
                    <span className="block text-sm font-medium text-gray-800">Subtotal</span>

                    <span className="mt-0.5 block text-xs leading-5 text-gray-500">
                      Free delivery is based on the product subtotal before discounts.
                    </span>
                  </span>
                </label>

                {/* -------------------------------------------------------- */}
                {/* Discounted Subtotal                                        */}
                {/* -------------------------------------------------------- */}

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                    value.thresholdBasedOn === 'DISCOUNTED_SUBTOTAL'
                      ? 'border-[#1F5C45] bg-[#E8F1EC]/50'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
                >
                  <input
                    type="radio"
                    name="free-delivery-threshold-based-on"
                    value="DISCOUNTED_SUBTOTAL"
                    checked={value.thresholdBasedOn === 'DISCOUNTED_SUBTOTAL'}
                    disabled={disabled}
                    onChange={() => handleThresholdBasedOnChange('DISCOUNTED_SUBTOTAL')}
                    className="mt-0.5 h-4 w-4 accent-[#1F5C45]"
                  />

                  <span>
                    <span className="block text-sm font-medium text-gray-800">
                      Discounted Subtotal
                    </span>

                    <span className="mt-0.5 block text-xs leading-5 text-gray-500">
                      Free delivery is based on the subtotal after discounts are applied.
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
