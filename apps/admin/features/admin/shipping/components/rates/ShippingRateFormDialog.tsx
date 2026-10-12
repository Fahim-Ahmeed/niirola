'use client';

import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

import { useGetCourierProvidersQuery } from '../../api/courierProviderApi';
import { useGetShippingZonesQuery } from '../../api/shippingZoneApi';
import {
  useCreateShippingRateMutation,
  useUpdateShippingRateMutation,
} from '../../api/shippingRateApi';

import type {
  CreateShippingRatePayload,
  ShippingRate,
  UpdateShippingRatePayload,
} from '../../types/shippingRate.types';

interface ShippingRateFormDialogProps {
  open: boolean;
  rate: ShippingRate | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface FormValues {
  courierProviderId: string;
  shippingZoneId: string;
  minWeight: string;
  maxWeight: string;
  baseCost: string;
  additionalWeightStep: string;
  additionalWeightCost: string;
  codFeePercent: string;
  isActive: boolean;
}

const initialValues: FormValues = {
  courierProviderId: '',
  shippingZoneId: '',
  minWeight: '0',
  maxWeight: '1',
  baseCost: '0',
  additionalWeightStep: '',
  additionalWeightCost: '',
  codFeePercent: '0',
  isActive: true,
};

function getReferenceId(value: string | { _id: string } | undefined): string {
  if (!value) return '';
  return typeof value === 'string' ? value : value._id;
}

function getInitialValues(rate: ShippingRate | null): FormValues {
  if (!rate) {
    return { ...initialValues };
  }

  return {
    courierProviderId: getReferenceId(rate.courierProvider),
    shippingZoneId: getReferenceId(rate.shippingZone),
    minWeight: String(rate.minWeight),
    maxWeight: String(rate.maxWeight),
    baseCost: String(rate.baseCost),
    additionalWeightStep:
      rate.additionalWeightStep != null ? String(rate.additionalWeightStep) : '',
    additionalWeightCost:
      rate.additionalWeightCost != null ? String(rate.additionalWeightCost) : '',
    codFeePercent: String(rate.codFeePercent ?? 0),
    isActive: rate.isActive,
  };
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data;

    if (data && typeof data === 'object' && 'message' in data) {
      const message = data.message;

      if (typeof message === 'string') {
        return message;
      }
    }
  }

  return 'Something went wrong. Please try again.';
}

export default function ShippingRateFormDialog({
  open,
  rate,
  onClose,
  onSaved,
}: ShippingRateFormDialogProps) {
  const [values, setValues] = useState<FormValues>(() => getInitialValues(rate));

  const [formError, setFormError] = useState('');

  const { data: providersResponse, isLoading: providersLoading } = useGetCourierProvidersQuery();

  const { data: zonesResponse, isLoading: zonesLoading } = useGetShippingZonesQuery();

  const [createRate, createState] = useCreateShippingRateMutation();
  const [updateRate, updateState] = useUpdateShippingRateMutation();

  const isSaving = createState.isLoading || updateState.isLoading;

  if (!open) return null;

  const providers = providersResponse?.data ?? [];
  const zones = zonesResponse?.data ?? [];

  const availableProviders = providers.filter(
    (provider) => provider.isActive || provider._id === values.courierProviderId,
  );

  const availableZones = zones.filter(
    (zone) => zone.isActive || zone._id === values.shippingZoneId,
  );

  function updateField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');

    const minWeight = Number(values.minWeight);
    const maxWeight = Number(values.maxWeight);
    const baseCost = Number(values.baseCost);
    const codFeePercent = Number(values.codFeePercent);

    if (!values.courierProviderId || !values.shippingZoneId) {
      setFormError('Select both a courier provider and a shipping zone.');
      return;
    }

    if (
      values.minWeight.trim() === '' ||
      values.maxWeight.trim() === '' ||
      values.baseCost.trim() === '' ||
      !Number.isFinite(minWeight) ||
      !Number.isFinite(maxWeight) ||
      !Number.isFinite(baseCost) ||
      minWeight < 0 ||
      maxWeight <= minWeight ||
      baseCost < 0
    ) {
      setFormError(
        'Enter valid weights and a non-negative base cost. Maximum weight must exceed minimum weight.',
      );
      return;
    }

    if (
      values.codFeePercent.trim() === '' ||
      !Number.isFinite(codFeePercent) ||
      codFeePercent < 0 ||
      codFeePercent > 100
    ) {
      setFormError('COD fee must be between 0 and 100 percent.');
      return;
    }

    const hasStep = values.additionalWeightStep.trim() !== '';
    const hasCost = values.additionalWeightCost.trim() !== '';

    if (hasStep !== hasCost) {
      setFormError('Enter both additional-weight fields or leave both empty.');
      return;
    }

    const additionalWeightStep = hasStep ? Number(values.additionalWeightStep) : undefined;

    const additionalWeightCost = hasCost ? Number(values.additionalWeightCost) : undefined;

    if (
      (additionalWeightStep !== undefined &&
        (!Number.isFinite(additionalWeightStep) || additionalWeightStep <= 0)) ||
      (additionalWeightCost !== undefined &&
        (!Number.isFinite(additionalWeightCost) || additionalWeightCost < 0))
    ) {
      setFormError(
        'Additional weight step must be greater than zero and its cost cannot be negative.',
      );
      return;
    }

    const commonPayload = {
      courierProviderId: values.courierProviderId,
      shippingZoneId: values.shippingZoneId,
      minWeight,
      maxWeight,
      baseCost,
      codFeePercent,
      isActive: values.isActive,
    };

    try {
      if (rate) {
        const payload: UpdateShippingRatePayload = {
          ...commonPayload,
          ...(hasStep && hasCost
            ? {
                additionalWeightStep,
                additionalWeightCost,
              }
            : rate.additionalWeightStep != null || rate.additionalWeightCost != null
              ? {
                  additionalWeightStep: null,
                  additionalWeightCost: null,
                }
              : {}),
        };

        await updateRate({
          rateId: rate._id,
          data: payload,
        }).unwrap();

        onSaved('Shipping rate updated successfully.');
      } else {
        const payload: CreateShippingRatePayload = {
          ...commonPayload,
          ...(hasStep && hasCost
            ? {
                additionalWeightStep,
                additionalWeightCost,
              }
            : {}),
        };

        await createRate(payload).unwrap();

        onSaved('Shipping rate created successfully.');
      }
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/15 disabled:cursor-not-allowed disabled:bg-gray-100';

  const labelClass = 'block text-sm font-medium text-gray-700';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="shipping-rate-dialog-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <div>
            <h2 id="shipping-rate-dialog-title" className="text-lg font-semibold text-gray-900">
              {rate ? 'Edit Shipping Rate' : 'Add Shipping Rate'}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Configure the courier&apos;s operational cost for a weight range.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Courier provider *
              <select
                required
                value={values.courierProviderId}
                disabled={providersLoading || isSaving}
                onChange={(event) => updateField('courierProviderId', event.target.value)}
                className={inputClass}
              >
                <option value="">
                  {providersLoading ? 'Loading couriers...' : 'Select courier'}
                </option>

                {availableProviders.map((provider) => (
                  <option key={provider._id} value={provider._id}>
                    {provider.name} ({provider.code}){!provider.isActive ? ' — Inactive' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              Shipping zone *
              <select
                required
                value={values.shippingZoneId}
                disabled={zonesLoading || isSaving}
                onChange={(event) => updateField('shippingZoneId', event.target.value)}
                className={inputClass}
              >
                <option value="">{zonesLoading ? 'Loading zones...' : 'Select zone'}</option>

                {availableZones.map((zone) => (
                  <option key={zone._id} value={zone._id}>
                    {zone.name}
                    {!zone.isActive ? ' — Inactive' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              Minimum weight (kg) *
              <input
                required
                type="number"
                min="0"
                step="any"
                value={values.minWeight}
                disabled={isSaving}
                onChange={(event) => updateField('minWeight', event.target.value)}
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Maximum weight (kg) *
              <input
                required
                type="number"
                min="0"
                step="any"
                value={values.maxWeight}
                disabled={isSaving}
                onChange={(event) => updateField('maxWeight', event.target.value)}
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Base courier cost (৳) *
              <input
                required
                type="number"
                min="0"
                step="any"
                value={values.baseCost}
                disabled={isSaving}
                onChange={(event) => updateField('baseCost', event.target.value)}
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              COD fee (%)
              <input
                required
                type="number"
                min="0"
                max="100"
                step="any"
                value={values.codFeePercent}
                disabled={isSaving}
                onChange={(event) => updateField('codFeePercent', event.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          <div className="rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900">Additional weight pricing</h3>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Optional. Configure both fields to calculate extra cost above the maximum weight.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Weight step (kg)
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="e.g. 1"
                  value={values.additionalWeightStep}
                  disabled={isSaving}
                  onChange={(event) => updateField('additionalWeightStep', event.target.value)}
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Cost per step (৳)
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="e.g. 20"
                  value={values.additionalWeightCost}
                  disabled={isSaving}
                  onChange={(event) => updateField('additionalWeightCost', event.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-lg bg-gray-50 px-4 py-3">
            <input
              type="checkbox"
              checked={values.isActive}
              disabled={isSaving}
              onChange={(event) => updateField('isActive', event.target.checked)}
              className="h-4 w-4 accent-[#1F5C45]"
            />

            <span>
              <span className="block text-sm font-medium text-gray-800">Active rate</span>

              <span className="block text-xs text-gray-500">
                Only active rates can be used for rate matching.
              </span>
            </span>
          </label>

          <footer className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving || providersLoading || zonesLoading}
              className="rounded-lg bg-[#1F5C45] px-5 py-2 text-sm font-semibold text-white hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : rate ? 'Save Changes' : 'Create Rate'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
