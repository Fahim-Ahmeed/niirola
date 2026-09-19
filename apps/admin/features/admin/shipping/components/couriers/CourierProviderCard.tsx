'use client';

import { CheckCircle2, KeyRound, Pencil, Truck, XCircle } from 'lucide-react';

import type { CourierProvider } from '../../types/courierProvider.types';

interface CourierProviderCardProps {
  provider: CourierProvider;
  onEdit?: (provider: CourierProvider) => void;
  onConfigureCredentials?: (provider: CourierProvider) => void;
  onToggleStatus?: (provider: CourierProvider) => void;
}

export default function CourierProviderCard({
  provider,
  onEdit,
  onConfigureCredentials,
  onToggleStatus,
}: CourierProviderCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <CourierProviderLogo provider={provider} />

          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {provider.code}
            </p>

            <h3 className="mt-1 truncate text-lg font-semibold text-gray-900">{provider.name}</h3>
          </div>
        </div>

        <StatusBadge isActive={provider.isActive} />
      </div>

      {/* Description */}
      {provider.description && (
        <p className="mt-4 line-clamp-2 text-sm leading-6 text-gray-500">{provider.description}</p>
      )}

      {/* Capabilities */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <CapabilityItem label="COD" enabled={provider.supportsCOD} />

        <CapabilityItem label="Tracking" enabled={provider.supportsTracking} />

        <CapabilityItem label="Webhook" enabled={provider.supportsWebhook} />

        <CapabilityItem label="Auto Assignment" enabled={provider.autoAssignmentEnabled} />
      </div>

      {/* Operational info */}
      <div className="mt-5 rounded-lg bg-gray-50 p-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-500">Assignment Priority</p>

            <p className="mt-1 text-sm font-semibold text-gray-900">{provider.priority}</p>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500">Environment</p>

            <p className="mt-1 text-sm font-semibold capitalize text-gray-900">
              {provider.apiConfig?.environment ?? 'sandbox'}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onConfigureCredentials?.(provider)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <KeyRound className="h-4 w-4" />
          Credentials
        </button>

        <button
          type="button"
          onClick={() => onEdit?.(provider)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1F5C45] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#164536]"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </button>

        <button
          type="button"
          onClick={() => onToggleStatus?.(provider)}
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
            provider.isActive
              ? 'border-red-200 text-red-600 hover:bg-red-50'
              : 'border-green-200 text-green-700 hover:bg-green-50'
          }`}
        >
          {provider.isActive ? (
            <>
              <XCircle className="h-4 w-4" />
              Deactivate
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Activate
            </>
          )}
        </button>
      </div>
    </div>
  );
}

interface CourierProviderLogoProps {
  provider: CourierProvider;
}

function CourierProviderLogo({ provider }: CourierProviderLogoProps) {
  const logoUrl = provider.logo?.url;

  if (logoUrl) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`${provider.name} logo`}
          className="h-full w-full object-contain p-1.5"
        />
      </div>
    );
  }

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
      <Truck className="h-5 w-5" />
    </div>
  );
}

interface StatusBadgeProps {
  isActive: boolean;
}

function StatusBadge({ isActive }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
      }`}
    >
      <span
        className={`mr-1.5 h-1.5 w-1.5 rounded-full ${isActive ? 'bg-green-500' : 'bg-gray-400'}`}
      />

      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

interface CapabilityItemProps {
  label: string;
  enabled: boolean;
}

function CapabilityItem({ label, enabled }: CapabilityItemProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5">
      <span className="text-xs font-medium text-gray-600">{label}</span>

      {enabled ? (
        <CheckCircle2 className="h-4 w-4 text-green-600" />
      ) : (
        <XCircle className="h-4 w-4 text-gray-400" />
      )}
    </div>
  );
}
