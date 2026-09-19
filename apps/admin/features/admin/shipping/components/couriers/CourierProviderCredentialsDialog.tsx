'use client';

import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';

import type {
  CourierProvider,
  CourierProviderCredentials,
  CourierProviderEnvironment,
  UpdateCourierProviderCredentialsPayload,
} from '../../types/courierProvider.types';

interface CourierProviderCredentialsDialogProps {
  open: boolean;
  provider?: CourierProvider | null;
  credentials?: CourierProviderCredentials;
  isLoading?: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (data: UpdateCourierProviderCredentialsPayload) => void;
}

interface FormState {
  baseUrl: string;
  apiKey: string;
  apiSecret: string;
  username: string;
  password: string;
  storeId: string;
  environment: CourierProviderEnvironment;
}

const createInitialForm = (credentials?: CourierProviderCredentials): FormState => ({
  baseUrl: credentials?.baseUrl ?? '',
  apiKey: credentials?.apiKey ?? '',
  apiSecret: credentials?.apiSecret ?? '',
  username: credentials?.username ?? '',
  password: credentials?.password ?? '',
  storeId: credentials?.storeId ?? '',
  environment: credentials?.environment ?? 'sandbox',
});

const createInitialVisibility = () => ({
  apiKey: false,
  apiSecret: false,
  password: false,
});

export default function CourierProviderCredentialsDialog({
  open,
  provider,
  credentials,
  isLoading = false,
  isSubmitting = false,
  onClose,
  onSubmit,
}: CourierProviderCredentialsDialogProps) {
  const [form, setForm] = useState<FormState>(() => createInitialForm(credentials));

  const [visibleFields, setVisibleFields] = useState(createInitialVisibility);

  if (!open || !provider) {
    return null;
  }

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const toggleVisibility = (field: keyof typeof visibleFields) => {
    setVisibleFields((current) => ({
      ...current,
      [field]: !current[field],
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const data: UpdateCourierProviderCredentialsPayload = {
      baseUrl: form.baseUrl.trim() || undefined,
      apiKey: form.apiKey.trim() || undefined,
      apiSecret: form.apiSecret.trim() || undefined,
      username: form.username.trim() || undefined,
      password: form.password || undefined,
      storeId: form.storeId.trim() || undefined,
      environment: form.environment,
    };

    onSubmit(data);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Courier Credentials</h2>

            <p className="mt-1 text-sm text-gray-500">
              Configure API credentials for {provider.name}.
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

        {isLoading ? (
          <CredentialsSkeleton />
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-6 p-6">
              <div className="rounded-lg bg-[#E8F1EC] p-4">
                <p className="text-sm font-medium text-[#164536]">
                  {provider.name} API Configuration
                </p>

                <p className="mt-1 text-xs leading-5 text-[#164536]/80">
                  These credentials are used only for communication with the courier provider. Keep
                  production credentials secure.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900">Connection</h3>

                <div className="mt-4 space-y-4">
                  <Field label="Base URL" hint="Provider API base URL.">
                    <input
                      type="url"
                      value={form.baseUrl}
                      onChange={(event) => updateField('baseUrl', event.target.value)}
                      placeholder="https://api.example.com"
                      autoComplete="url"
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
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900">Authentication</h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <SecretField
                    label="API Key"
                    value={form.apiKey}
                    visible={visibleFields.apiKey}
                    onChange={(value) => updateField('apiKey', value)}
                    onToggleVisibility={() => toggleVisibility('apiKey')}
                    placeholder="Enter API key"
                  />

                  <SecretField
                    label="API Secret"
                    value={form.apiSecret}
                    visible={visibleFields.apiSecret}
                    onChange={(value) => updateField('apiSecret', value)}
                    onToggleVisibility={() => toggleVisibility('apiSecret')}
                    placeholder="Enter API secret"
                  />

                  <Field label="Username">
                    <input
                      type="text"
                      value={form.username}
                      onChange={(event) => updateField('username', event.target.value)}
                      placeholder="API username"
                      autoComplete="username"
                      className={inputClassName}
                    />
                  </Field>

                  <SecretField
                    label="Password"
                    value={form.password}
                    visible={visibleFields.password}
                    onChange={(value) => updateField('password', value)}
                    onToggleVisibility={() => toggleVisibility('password')}
                    placeholder="API password"
                  />

                  <Field label="Store ID" hint="Required only if supported by the provider.">
                    <input
                      type="text"
                      value={form.storeId}
                      onChange={(event) => updateField('storeId', event.target.value)}
                      placeholder="Store ID"
                      autoComplete="off"
                      className={inputClassName}
                    />
                  </Field>
                </div>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <p className="text-xs leading-5 text-amber-800">
                  Never share production API credentials in screenshots, logs, browser console
                  output, or source code.
                </p>
              </div>
            </div>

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
                disabled={isSubmitting}
                className="rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : 'Save Credentials'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Field                                                                      */
/* -------------------------------------------------------------------------- */

interface FieldProps {
  label: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, hint, children }: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700">{label}</label>

      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}

      <div className="mt-1.5">{children}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Secret Field                                                               */
/* -------------------------------------------------------------------------- */

interface SecretFieldProps {
  label: string;
  value: string;
  visible: boolean;
  placeholder?: string;
  onChange: (value: string) => void;
  onToggleVisibility: () => void;
}

function SecretField({
  label,
  value,
  visible,
  placeholder,
  onChange,
  onToggleVisibility,
}: SecretFieldProps) {
  return (
    <Field label={label}>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          className={`${inputClassName} pr-11`}
        />

        <button
          type="button"
          onClick={onToggleVisibility}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </Field>
  );
}

/* -------------------------------------------------------------------------- */
/* Loading                                                                    */
/* -------------------------------------------------------------------------- */

function CredentialsSkeleton() {
  return (
    <div className="animate-pulse space-y-6 p-6">
      <div className="h-20 rounded-lg bg-gray-100" />

      <div>
        <div className="h-4 w-28 rounded bg-gray-200" />

        <div className="mt-4 space-y-4">
          <div className="h-11 rounded-lg bg-gray-100" />
          <div className="h-11 rounded-lg bg-gray-100" />
        </div>
      </div>

      <div>
        <div className="h-4 w-28 rounded bg-gray-200" />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="h-11 rounded-lg bg-gray-100" />
          <div className="h-11 rounded-lg bg-gray-100" />
          <div className="h-11 rounded-lg bg-gray-100" />
          <div className="h-11 rounded-lg bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

const inputClassName =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10';
