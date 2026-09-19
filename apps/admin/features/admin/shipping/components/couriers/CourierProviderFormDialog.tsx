'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

import type {
  CourierProvider,
  CourierProviderEnvironment,
  CreateCourierProviderPayload,
  UpdateCourierProviderPayload,
} from '../../types/courierProvider.types';

interface CourierProviderFormDialogProps {
  open: boolean;
  provider?: CourierProvider | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCourierProviderPayload | UpdateCourierProviderPayload) => void;
}

interface FormState {
  name: string;
  code: string;
  description: string;
  priority: string;
  supportsCOD: boolean;
  supportsTracking: boolean;
  supportsWebhook: boolean;
  autoAssignmentEnabled: boolean;
  baseUrl: string;
  environment: CourierProviderEnvironment;
}

const createInitialForm = (provider?: CourierProvider | null): FormState => {
  if (!provider) {
    return {
      name: '',
      code: '',
      description: '',
      priority: '0',
      supportsCOD: true,
      supportsTracking: true,
      supportsWebhook: false,
      autoAssignmentEnabled: false,
      baseUrl: '',
      environment: 'sandbox',
    };
  }

  return {
    name: provider.name,
    code: provider.code,
    description: provider.description ?? '',
    priority: String(provider.priority ?? 0),
    supportsCOD: provider.supportsCOD,
    supportsTracking: provider.supportsTracking,
    supportsWebhook: provider.supportsWebhook,
    autoAssignmentEnabled: provider.autoAssignmentEnabled,
    baseUrl: provider.apiConfig?.baseUrl ?? '',
    environment: provider.apiConfig?.environment ?? 'sandbox',
  };
};

export default function CourierProviderFormDialog({
  open,
  provider,
  isSubmitting = false,
  onClose,
  onSubmit,
}: CourierProviderFormDialogProps) {
  const [form, setForm] = useState<FormState>(() => createInitialForm(provider));

  if (!open) {
    return null;
  }

  const isEditing = Boolean(provider);

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    const description = form.description.trim();
    const baseUrl = form.baseUrl.trim();

    if (!name || !code) {
      return;
    }

    const apiConfig = {
      ...(baseUrl ? { baseUrl } : {}),
      environment: form.environment,
    };

    if (isEditing) {
      const data: UpdateCourierProviderPayload = {
        name,
        code,
        description: description || undefined,
        priority: Number(form.priority) || 0,
        supportsCOD: form.supportsCOD,
        supportsTracking: form.supportsTracking,
        supportsWebhook: form.supportsWebhook,
        autoAssignmentEnabled: form.autoAssignmentEnabled,
        apiConfig,
      };

      onSubmit(data);
      return;
    }

    const data: CreateCourierProviderPayload = {
      name,
      code,
      description: description || undefined,
      priority: Number(form.priority) || 0,
      supportsCOD: form.supportsCOD,
      supportsTracking: form.supportsTracking,
      supportsWebhook: form.supportsWebhook,
      autoAssignmentEnabled: form.autoAssignmentEnabled,
      apiConfig,
    };

    onSubmit(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {isEditing ? 'Edit Courier Provider' : 'Add Courier Provider'}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Configure courier capabilities and assignment settings.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-6 p-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Basic Information</h3>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Provider Name" required>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Pathao"
                    maxLength={100}
                    required
                    className={inputClassName}
                  />
                </Field>

                <Field label="Provider Code" required>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(event) => updateField('code', event.target.value.toUpperCase())}
                    placeholder="PATHAO"
                    maxLength={50}
                    required
                    className={inputClassName}
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field label="Description">
                  <textarea
                    value={form.description}
                    onChange={(event) => updateField('description', event.target.value)}
                    placeholder="Courier provider description..."
                    maxLength={500}
                    rows={3}
                    className={inputClassName}
                  />
                </Field>
              </div>
            </div>

            {/* Capabilities */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Capabilities</h3>

              <div className="mt-4 space-y-3">
                <ToggleField
                  label="Cash on Delivery"
                  description="This courier can handle COD shipments."
                  checked={form.supportsCOD}
                  onChange={(value) => updateField('supportsCOD', value)}
                />

                <ToggleField
                  label="Shipment Tracking"
                  description="This courier provides shipment tracking."
                  checked={form.supportsTracking}
                  onChange={(value) => updateField('supportsTracking', value)}
                />

                <ToggleField
                  label="Webhook"
                  description="This courier can send shipment status updates through webhook."
                  checked={form.supportsWebhook}
                  onChange={(value) => updateField('supportsWebhook', value)}
                />
              </div>
            </div>

            {/* Assignment */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Assignment Settings</h3>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Priority" hint="Lower number gets higher priority.">
                  <input
                    type="number"
                    min={0}
                    value={form.priority}
                    onChange={(event) => updateField('priority', event.target.value)}
                    className={inputClassName}
                  />
                </Field>

                <ToggleField
                  label="Auto Assignment"
                  description="Allow this courier to be selected automatically."
                  checked={form.autoAssignmentEnabled}
                  onChange={(value) => updateField('autoAssignmentEnabled', value)}
                />
              </div>
            </div>

            {/* API Environment */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900">API Configuration</h3>

              <div className="mt-4 space-y-4">
                <Field label="Base URL" hint="Provider API base URL.">
                  <input
                    type="url"
                    value={form.baseUrl}
                    onChange={(event) => updateField('baseUrl', event.target.value)}
                    placeholder="https://api.example.com"
                    className={inputClassName}
                  />
                </Field>

                <Field label="Environment">
                  <select
                    value={form.environment}
                    onChange={(event) =>
                      updateField('environment', event.target.value as CourierProviderEnvironment)
                    }
                    className={inputClassName}
                  >
                    <option value="sandbox">Sandbox</option>
                    <option value="production">Production</option>
                  </select>
                </Field>
              </div>

              <div className="mt-3 rounded-lg bg-[#E8F1EC] p-3">
                <p className="text-xs leading-5 text-[#164536]">
                  API credentials are configured separately and are not stored in this form.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-gray-200 bg-white px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !form.name.trim() || !form.code.trim()}
              className="rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Courier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Shared form components                                                     */
/* -------------------------------------------------------------------------- */

interface FieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, required, hint, children }: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700">
        {label}

        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}

      <div className="mt-1.5">{children}</div>
    </div>
  );
}

interface ToggleFieldProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function ToggleField({ label, description, checked, onChange }: ToggleFieldProps) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-gray-200 p-4 transition hover:bg-gray-50">
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>

        <p className="mt-1 text-xs leading-5 text-gray-500">{description}</p>
      </div>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#1F5C45]"
      />
    </label>
  );
}

const inputClassName =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10';
