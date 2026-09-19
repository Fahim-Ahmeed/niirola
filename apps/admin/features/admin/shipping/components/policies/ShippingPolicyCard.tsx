'use client';

import { CheckCircle2, Edit3, Loader2, ShieldCheck } from 'lucide-react';

import type { ShippingPolicy } from '../../types/shippingPolicy.types';

interface ShippingPolicyCardProps {
  policy: ShippingPolicy;
  onEdit: (policy: ShippingPolicy) => void;
  onActivate: (policy: ShippingPolicy) => void;
  isActivating: boolean;
}

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('en-BD', {
    maximumFractionDigits: 2,
  }).format(amount);

const getThresholdLabel = (
  thresholdBasedOn: ShippingPolicy['freeDelivery']['thresholdBasedOn'],
) => {
  return thresholdBasedOn === 'SUBTOTAL' ? 'Subtotal' : 'Discounted Subtotal';
};

const getCodAdvanceSummary = (policy: ShippingPolicy['codAdvance']) => {
  if (!policy.enabled) {
    return 'Disabled';
  }

  const value =
    policy.type === 'PERCENTAGE' ? `${policy.value}%` : `৳${formatAmount(policy.value)}`;

  if (policy.shippingZones.length === 0) {
    return value;
  }

  return `${value} • ${policy.shippingZones.length} zone${
    policy.shippingZones.length > 1 ? 's' : ''
  }`;
};

export const ShippingPolicyCard = ({
  policy,
  onEdit,
  onActivate,
  isActivating,
}: ShippingPolicyCardProps) => {
  const { freeDelivery, codAdvance } = policy;

  return (
    <div
      className={[
        'rounded-2xl border bg-white p-5 shadow-sm transition',
        policy.isActive ? 'border-[#1F5C45]/30 ring-1 ring-[#1F5C45]/10' : 'border-slate-200',
      ].join(' ')}
    >
      {/* ------------------------------------------------------------------ */}
      {/* Header                                                             */}
      {/* ------------------------------------------------------------------ */}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-[#164536]">{policy.name}</h3>

            {policy.isActive ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-medium text-[#1F5C45]">
                <CheckCircle2 size={13} />
                Active
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                Inactive
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-slate-500">
            Updated{' '}
            {new Date(policy.updatedAt).toLocaleDateString('en-BD', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(policy)}
            disabled={isActivating}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:border-[#1F5C45]/30 hover:bg-[#E8F1EC] hover:text-[#1F5C45] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Edit3 size={15} />
            Edit
          </button>

          {!policy.isActive && (
            <button
              type="button"
              onClick={() => onActivate(policy)}
              disabled={isActivating}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1F5C45] px-3 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isActivating ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <ShieldCheck size={15} />
              )}

              {isActivating ? 'Activating...' : 'Activate'}
            </button>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Policy Details                                                     */}
      {/* ------------------------------------------------------------------ */}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {/* Free Delivery */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Free Delivery
          </p>

          {freeDelivery.enabled ? (
            <>
              <p className="mt-2 text-lg font-semibold text-[#164536]">
                ৳{formatAmount(freeDelivery.thresholdAmount)}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Based on {getThresholdLabel(freeDelivery.thresholdBasedOn)}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm font-medium text-slate-400">Disabled</p>
          )}
        </div>

        {/* COD Advance */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">COD Advance</p>

          <p className="mt-2 text-lg font-semibold text-[#164536]">
            {getCodAdvanceSummary(codAdvance)}
          </p>

          {codAdvance.enabled && (
            <p className="mt-1 text-xs text-slate-500">Required for selected shipping zones</p>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Active Policy Notice                                               */}
      {/* ------------------------------------------------------------------ */}

      {policy.isActive && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#1F5C45]/10 bg-[#E8F1EC]/60 px-3.5 py-3 text-xs text-[#164536]">
          <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#1F5C45]" />

          <p>This is the policy currently used by customer checkout.</p>
        </div>
      )}
    </div>
  );
};
