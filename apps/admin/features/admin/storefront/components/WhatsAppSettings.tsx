'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import type {
  StorefrontSettings,
  StorefrontWhatsAppPosition,
  StorefrontWhatsAppSettings,
} from '../types/storefront-settings.types';

interface WhatsAppSettingsProps {
  settings: StorefrontSettings;
}

const DEFAULT_WHATSAPP_SETTINGS: StorefrontWhatsAppSettings = {
  isEnabled: false,
  phoneNumber: '',
  defaultLabel: 'Chat with us',
  defaultMessage: 'Hi, I need some help.',
  position: 'bottom-left',
};

export default function WhatsAppSettings({ settings }: WhatsAppSettingsProps) {
  const [updateStorefrontSettings, { isLoading: isSaving }] = useUpdateStorefrontSettingsMutation();

  /*
   * ============================================================
   * WHATSAPP SETTINGS
   * ============================================================
   */

  const [whatsapp, setWhatsapp] = useState<StorefrontWhatsAppSettings>({
    ...DEFAULT_WHATSAPP_SETTINGS,
    ...settings.whatsapp,
  });

  /*
   * ============================================================
   * FIELD HELPERS
   * ============================================================
   */

  const updateField = <K extends keyof StorefrontWhatsAppSettings>(
    field: K,
    value: StorefrontWhatsAppSettings[K],
  ) => {
    setWhatsapp((current) => ({
      ...current,
      [field]: value,
    }));
  };

  /*
   * ============================================================
   * SAVE
   * ============================================================
   */

  const handleSave = async () => {
    try {
      await updateStorefrontSettings({
        whatsapp: {
          ...whatsapp,
          phoneNumber: whatsapp.phoneNumber?.trim() ?? '',
          defaultLabel: whatsapp.defaultLabel.trim(),
          defaultMessage: whatsapp.defaultMessage.trim(),
        },
      }).unwrap();

      toast.success('WhatsApp settings updated successfully.');
    } catch (error) {
      /*
       * API errors are already handled by apiToastMiddleware.
       * Do not show another error toast here.
       */
      console.error('Failed to update WhatsApp settings:', error);
    }
  };

  /*
   * ============================================================
   * POSITION
   * ============================================================
   */

  const handlePositionChange = (position: StorefrontWhatsAppPosition) => {
    updateField('position', position);
  };

  return (
    <div className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
      {/* ======================================================
          HEADER
      ======================================================= */}

      <div className="border-b border-[#E8EFEB] px-6 py-5">
        <div>
          <h2 className="text-lg font-semibold text-[#164536]">WhatsApp Settings</h2>

          <p className="mt-1 text-sm text-[#64748B]">
            Configure the global WhatsApp contact button for your customer storefront.
          </p>
        </div>
      </div>

      {/* ======================================================
          SETTINGS
      ======================================================= */}

      <div className="space-y-6 p-6">
        {/* ====================================================
            ENABLE WHATSAPP
        ===================================================== */}

        <div className="rounded-xl border border-[#DCE9E3] bg-[#F8FAF9] p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#164536]">WhatsApp Support</h3>

              <p className="mt-1 text-sm text-[#64748B]">
                Enable the global WhatsApp contact button on the customer storefront.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={whatsapp.isEnabled}
              onClick={() => updateField('isEnabled', !whatsapp.isEnabled)}
              className={[
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                whatsapp.isEnabled ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
              ].join(' ')}
            >
              <span
                className={[
                  'inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform',
                  whatsapp.isEnabled ? 'translate-x-5' : 'translate-x-0.5',
                ].join(' ')}
              />
            </button>
          </div>

          {!whatsapp.isEnabled && (
            <p className="mt-4 rounded-lg border border-[#E8EFEB] bg-white px-4 py-3 text-xs text-[#64748B]">
              WhatsApp is currently disabled on the customer storefront.
            </p>
          )}
        </div>

        {/* ====================================================
            CONTACT NUMBER
        ===================================================== */}

        <div>
          <label
            htmlFor="whatsapp-phone-number"
            className="block text-sm font-semibold text-[#164536]"
          >
            WhatsApp Number
          </label>

          <p className="mt-1 text-xs text-[#64748B]">
            Use the international format without the + sign. Example: 8801712345678
          </p>

          <input
            id="whatsapp-phone-number"
            type="tel"
            value={whatsapp.phoneNumber ?? ''}
            onChange={(event) => updateField('phoneNumber', event.target.value)}
            placeholder="8801712345678"
            className="mt-3 w-full rounded-lg border border-[#D5E2DC] bg-white px-4 py-2.5 text-sm text-[#164536] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />

          <p className="mt-2 text-xs text-[#64748B]">
            This number will be used to generate the WhatsApp contact link.
          </p>
        </div>

        {/* ====================================================
            DEFAULT LABEL
        ===================================================== */}

        <div>
          <label
            htmlFor="whatsapp-default-label"
            className="block text-sm font-semibold text-[#164536]"
          >
            Default Button Label
          </label>

          <p className="mt-1 text-xs text-[#64748B]">
            Text displayed on the global WhatsApp button.
          </p>

          <input
            id="whatsapp-default-label"
            type="text"
            maxLength={50}
            value={whatsapp.defaultLabel}
            onChange={(event) => updateField('defaultLabel', event.target.value)}
            placeholder="Chat with us"
            className="mt-3 w-full rounded-lg border border-[#D5E2DC] bg-white px-4 py-2.5 text-sm text-[#164536] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />

          <div className="mt-2 flex justify-end">
            <span className="text-xs text-[#94A3B8]">{whatsapp.defaultLabel.length}/50</span>
          </div>
        </div>

        {/* ====================================================
            DEFAULT MESSAGE
        ===================================================== */}

        <div>
          <label
            htmlFor="whatsapp-default-message"
            className="block text-sm font-semibold text-[#164536]"
          >
            Default Message
          </label>

          <p className="mt-1 text-xs text-[#64748B]">
            Message automatically added when a customer opens WhatsApp from the global button.
          </p>

          <textarea
            id="whatsapp-default-message"
            rows={4}
            maxLength={500}
            value={whatsapp.defaultMessage}
            onChange={(event) => updateField('defaultMessage', event.target.value)}
            placeholder="Hi, I need some help."
            className="mt-3 w-full resize-y rounded-lg border border-[#D5E2DC] bg-white px-4 py-3 text-sm text-[#164536] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />

          <div className="mt-2 flex justify-end">
            <span className="text-xs text-[#94A3B8]">{whatsapp.defaultMessage.length}/500</span>
          </div>
        </div>

        {/* ====================================================
            BUTTON POSITION
        ===================================================== */}

        <div>
          <div>
            <h3 className="text-sm font-semibold text-[#164536]">Button Position</h3>

            <p className="mt-1 text-xs text-[#64748B]">
              Choose where the global WhatsApp button should appear on the storefront.
            </p>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {/* Bottom Left */}
            <button
              type="button"
              onClick={() => handlePositionChange('bottom-left')}
              className={[
                'rounded-xl border p-4 text-left transition',
                whatsapp.position === 'bottom-left'
                  ? 'border-[#1F5C45] bg-[#E8F1EC] ring-1 ring-[#1F5C45]'
                  : 'border-[#D5E2DC] bg-white hover:bg-[#F8FAF9]',
              ].join(' ')}
            >
              <div className="flex items-center gap-3">
                <div
                  className={[
                    'flex h-10 w-10 items-end justify-start rounded-lg border bg-white p-1.5',
                    whatsapp.position === 'bottom-left' ? 'border-[#AFCFC0]' : 'border-[#E2E8E5]',
                  ].join(' ')}
                >
                  <span className="h-3 w-3 rounded-full bg-[#1F5C45]" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#164536]">Bottom Left</p>

                  <p className="mt-0.5 text-xs text-[#64748B]">Fixed to the bottom-left corner.</p>
                </div>
              </div>
            </button>

            {/* Bottom Right */}
            <button
              type="button"
              onClick={() => handlePositionChange('bottom-right')}
              className={[
                'rounded-xl border p-4 text-left transition',
                whatsapp.position === 'bottom-right'
                  ? 'border-[#1F5C45] bg-[#E8F1EC] ring-1 ring-[#1F5C45]'
                  : 'border-[#D5E2DC] bg-white hover:bg-[#F8FAF9]',
              ].join(' ')}
            >
              <div className="flex items-center gap-3">
                <div
                  className={[
                    'flex h-10 w-10 items-end justify-end rounded-lg border bg-white p-1.5',
                    whatsapp.position === 'bottom-right' ? 'border-[#AFCFC0]' : 'border-[#E2E8E5]',
                  ].join(' ')}
                >
                  <span className="h-3 w-3 rounded-full bg-[#1F5C45]" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#164536]">Bottom Right</p>

                  <p className="mt-0.5 text-xs text-[#64748B]">Fixed to the bottom-right corner.</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* ====================================================
            SAVE
        ===================================================== */}

        <div className="flex justify-end border-t border-[#E8EFEB] pt-5">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-lg bg-[#1F5C45] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
