'use client';

import { useMemo, useState } from 'react';
import { Loader2, X } from 'lucide-react';

import type {
  CodAdvancePolicy,
  CreateShippingPolicyInput,
  FreeDeliveryPolicy,
  ShippingPolicy,
  UpdateShippingPolicyInput,
} from '../../types/shippingPolicy.types';

import CodAdvancePolicyCard from './CodAdvancePolicyCard';
import FreeDeliveryPolicyCard from './FreeDeliveryPolicyCard';

interface ShippingPolicyFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  policy?: ShippingPolicy | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (data: CreateShippingPolicyInput) => Promise<void>;
  onUpdate: (policyId: string, data: UpdateShippingPolicyInput) => Promise<void>;
}

const DEFAULT_FREE_DELIVERY: FreeDeliveryPolicy = {
  enabled: false,
  thresholdAmount: 0,
  thresholdBasedOn: 'DISCOUNTED_SUBTOTAL',
};

const DEFAULT_COD_ADVANCE: CodAdvancePolicy = {
  enabled: false,
  shippingZones: [],
  type: 'FIXED',
  value: 0,
};

export const ShippingPolicyFormDialog = ({
  open,
  mode,
  policy,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: ShippingPolicyFormDialogProps) => {
  const [name, setName] = useState(mode === 'edit' && policy ? policy.name : '');

  const [freeDelivery, setFreeDelivery] = useState<FreeDeliveryPolicy>(
    mode === 'edit' && policy
      ? {
          ...policy.freeDelivery,
        }
      : {
          ...DEFAULT_FREE_DELIVERY,
        },
  );

  const [codAdvance, setCodAdvance] = useState<CodAdvancePolicy>(
    mode === 'edit' && policy
      ? {
          ...policy.codAdvance,
          shippingZones: [...policy.codAdvance.shippingZones],
        }
      : {
          ...DEFAULT_COD_ADVANCE,
          shippingZones: [],
        },
  );

  const [validationError, setValidationError] = useState<string | null>(null);

  const title = mode === 'create' ? 'Add Shipping Policy' : 'Edit Shipping Policy';

  const submitLabel = mode === 'create' ? 'Create Policy' : 'Save Changes';

  const trimmedName = name.trim();

  const canSubmit = useMemo(() => {
    if (!trimmedName) {
      return false;
    }

    if (freeDelivery.enabled && freeDelivery.thresholdAmount < 0) {
      return false;
    }

    if (codAdvance.enabled) {
      if (codAdvance.shippingZones.length === 0) {
        return false;
      }

      if (codAdvance.value <= 0) {
        return false;
      }

      if (codAdvance.type === 'PERCENTAGE' && codAdvance.value >= 100) {
        return false;
      }
    }

    return true;
  }, [trimmedName, freeDelivery, codAdvance]);

  if (!open) {
    return null;
  }

  const handleSubmit = async () => {
    setValidationError(null);

    if (!trimmedName) {
      setValidationError('Policy name is required.');
      return;
    }

    if (freeDelivery.enabled && freeDelivery.thresholdAmount < 0) {
      setValidationError('Free delivery threshold cannot be negative.');
      return;
    }

    if (codAdvance.enabled) {
      if (codAdvance.shippingZones.length === 0) {
        setValidationError('Select at least one shipping zone for COD advance.');
        return;
      }

      if (codAdvance.value <= 0) {
        setValidationError('COD advance value must be greater than 0.');
        return;
      }

      if (codAdvance.type === 'PERCENTAGE' && codAdvance.value >= 100) {
        setValidationError('COD advance percentage must be less than 100%.');
        return;
      }
    }

    const data: CreateShippingPolicyInput = {
      name: trimmedName,
      freeDelivery: {
        ...freeDelivery,
        thresholdAmount: Number(freeDelivery.thresholdAmount),
      },
      codAdvance: {
        ...codAdvance,
        value: Number(codAdvance.value),
        shippingZones: [...codAdvance.shippingZones],
      },
    };

    if (mode === 'create') {
      await onCreate(data);
      return;
    }

    if (!policy) {
      setValidationError('Shipping policy information is missing.');
      return;
    }

    await onUpdate(policy._id, data);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shipping-policy-dialog-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* ---------------------------------------------------------------- */}
        {/* Header                                                           */}
        {/* ---------------------------------------------------------------- */}

        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="shipping-policy-dialog-title" className="text-lg font-semibold text-[#164536]">
              {title}
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Configure free delivery and COD advance rules.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Body                                                             */}
        {/* ---------------------------------------------------------------- */}

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="space-y-5">
            {/* Policy Name */}
            <div>
              <label
                htmlFor="shipping-policy-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Policy Name
              </label>

              <input
                id="shipping-policy-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setValidationError(null);
                }}
                maxLength={100}
                disabled={isSubmitting}
                placeholder="e.g. Default Shipping Policy"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-slate-50"
              />

              <div className="mt-1 flex justify-end">
                <span className="text-[11px] text-slate-400">{name.length}/100</span>
              </div>
            </div>

            {/* Free Delivery */}
            <FreeDeliveryPolicyCard
              value={freeDelivery}
              onChange={(value) => {
                setFreeDelivery(value);
                setValidationError(null);
              }}
              disabled={isSubmitting}
            />

            {/* COD Advance */}
            <CodAdvancePolicyCard
              value={codAdvance}
              onChange={(value) => {
                setCodAdvance(value);
                setValidationError(null);
              }}
              disabled={isSubmitting}
            />

            {/* Validation Error */}
            {validationError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {validationError}
              </div>
            )}

            {/* Create Info */}
            {mode === 'create' && (
              <div className="rounded-xl border border-[#1F5C45]/10 bg-[#E8F1EC]/60 px-4 py-3 text-xs leading-5 text-[#164536]">
                New policies are created as inactive. You can activate the policy after creating it.
              </div>
            )}
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Footer                                                           */}
        {/* ---------------------------------------------------------------- */}

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50/60 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit || isSubmitting}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1F5C45] px-5 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}

            {isSubmitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
