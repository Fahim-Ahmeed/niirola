'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import type { CODConfirmationMode, StorefrontSettings } from '../types/storefront-settings.types';

interface OrderSettingsProps {
  settings: StorefrontSettings;
}

export default function OrderSettings({ settings }: OrderSettingsProps) {
  const [codConfirmationMode, setCodConfirmationMode] = useState<CODConfirmationMode>(
    settings.orderSettings?.codConfirmationMode ?? 'AUTO',
  );

  const [updateStorefrontSettings, { isLoading }] = useUpdateStorefrontSettingsMutation();

  const handleSave = async () => {
    try {
      await updateStorefrontSettings({
        orderSettings: {
          codConfirmationMode,
        },
      }).unwrap();

      toast.success('Order settings updated successfully');
    } catch (error) {
      console.error('Failed to update order settings:', error);
      toast.error('Failed to update order settings. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
        <div className="border-b border-[#E8F1EC] px-6 py-5">
          <h2 className="text-lg font-semibold text-[#164536]">COD Confirmation</h2>

          <p className="mt-1 text-sm leading-6 text-[#64748B]">
            Choose how Cash on Delivery orders should be confirmed after checkout.
          </p>
        </div>

        <div className="space-y-4 px-6 py-6">
          {/* Automatic */}
          <label
            className={[
              'block cursor-pointer rounded-xl border p-4 transition',
              codConfirmationMode === 'AUTO'
                ? 'border-[#1F5C45] bg-[#E8F1EC]'
                : 'border-[#E2E8F0] bg-white hover:border-[#B8CEC4]',
            ].join(' ')}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="codConfirmationMode"
                value="AUTO"
                checked={codConfirmationMode === 'AUTO'}
                onChange={() => setCodConfirmationMode('AUTO')}
                className="mt-1 h-4 w-4 accent-[#1F5C45]"
              />

              <div>
                <p className="text-sm font-semibold text-[#164536]">Automatic Confirmation</p>

                <p className="mt-1 text-sm leading-6 text-[#64748B]">
                  COD orders are automatically confirmed after checkout. Inventory is deducted and
                  shipping assignment can proceed automatically.
                </p>
              </div>
            </div>
          </label>

          {/* Manual */}
          <label
            className={[
              'block cursor-pointer rounded-xl border p-4 transition',
              codConfirmationMode === 'MANUAL'
                ? 'border-[#1F5C45] bg-[#E8F1EC]'
                : 'border-[#E2E8F0] bg-white hover:border-[#B8CEC4]',
            ].join(' ')}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="codConfirmationMode"
                value="MANUAL"
                checked={codConfirmationMode === 'MANUAL'}
                onChange={() => setCodConfirmationMode('MANUAL')}
                className="mt-1 h-4 w-4 accent-[#1F5C45]"
              />

              <div>
                <p className="text-sm font-semibold text-[#164536]">Manual Confirmation</p>

                <p className="mt-1 text-sm leading-6 text-[#64748B]">
                  COD orders remain pending after checkout until an admin manually confirms the
                  order.
                </p>
              </div>
            </div>
          </label>

          {/* Save */}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isLoading}
              className="rounded-lg bg-[#1F5C45] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
