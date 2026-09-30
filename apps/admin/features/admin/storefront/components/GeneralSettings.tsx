'use client';
import { toast } from 'sonner';
import { useState } from 'react';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import type { StorefrontSettings } from '../types/storefront-settings.types';

interface GeneralSettingsProps {
  settings: StorefrontSettings;
}

export default function GeneralSettings({ settings }: GeneralSettingsProps) {
  const [updateStorefrontSettings, { isLoading: isSaving }] = useUpdateStorefrontSettingsMutation();

  const [storeName, setStoreName] = useState(settings.general.storeName ?? '');

  const [tagline, setTagline] = useState(settings.general.tagline ?? '');

  const [isStorefrontEnabled, setIsStorefrontEnabled] = useState(
    settings.general.isStorefrontEnabled,
  );

  const [announcementEnabled, setAnnouncementEnabled] = useState(
    settings.general.announcementBar?.isEnabled ?? false,
  );

  const [announcementMessage, setAnnouncementMessage] = useState(
    settings.general.announcementBar?.message ?? '',
  );

  const [announcementHref, setAnnouncementHref] = useState(
    settings.general.announcementBar?.href ?? '',
  );

  const handleSave = async () => {
    try {
      await updateStorefrontSettings({
        general: {
          storeName,
          tagline,
          isStorefrontEnabled,
          announcementBar: {
            isEnabled: announcementEnabled,
            message: announcementMessage,
            href: announcementHref,
          },
        },
      }).unwrap();

      toast.success('General settings updated successfully.');
    } catch (error) {
      console.error('Failed to update general settings:', error);
    }
  };

  return (
    <div className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
      <div className="border-b border-[#E8EFEB] px-6 py-5">
        <h2 className="text-lg font-semibold text-[#164536]">General Settings</h2>

        <p className="mt-1 text-sm text-[#64748B]">
          Manage your store identity and storefront availability.
        </p>
      </div>

      <div className="space-y-6 p-6">
        {/* Store Information */}
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#334155]">Store Name</label>

            <input
              type="text"
              value={storeName}
              onChange={(event) => setStoreName(event.target.value)}
              className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
              placeholder="Enter store name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#334155]">Tagline</label>

            <input
              type="text"
              value={tagline}
              onChange={(event) => setTagline(event.target.value)}
              className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
              placeholder="Enter store tagline"
            />
          </div>
        </div>

        {/* Storefront Status */}
        <div className="rounded-lg border border-[#DCE9E3] bg-[#F8FAF9] p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#164536]">Storefront Enabled</p>

              <p className="mt-1 text-xs text-[#64748B]">
                Allow customers to access the storefront.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsStorefrontEnabled((previous) => !previous)}
              className={[
                'relative h-6 w-11 rounded-full transition-colors',
                isStorefrontEnabled ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
              ].join(' ')}
              aria-label="Toggle storefront"
            >
              <span
                className={[
                  'absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                  isStorefrontEnabled ? 'translate-x-6' : 'translate-x-1',
                ].join(' ')}
              />
            </button>
          </div>
        </div>

        {/* Announcement Bar */}
        <div className="rounded-lg border border-[#DCE9E3] bg-[#F8FAF9] p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#164536]">Announcement Bar</p>

              <p className="mt-1 text-xs text-[#64748B]">
                Show an announcement message at the top of the store.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAnnouncementEnabled((previous) => !previous)}
              className={[
                'relative h-6 w-11 rounded-full transition-colors',
                announcementEnabled ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
              ].join(' ')}
              aria-label="Toggle announcement bar"
            >
              <span
                className={[
                  'absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                  announcementEnabled ? 'translate-x-6' : 'translate-x-1',
                ].join(' ')}
              />
            </button>
          </div>

          {announcementEnabled && (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#334155]">Message</label>

                <input
                  type="text"
                  value={announcementMessage}
                  onChange={(event) => setAnnouncementMessage(event.target.value)}
                  className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                  placeholder="e.g. Free delivery inside Dhaka"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#334155]">Link</label>

                <input
                  type="text"
                  value={announcementHref}
                  onChange={(event) => setAnnouncementHref(event.target.value)}
                  className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                  placeholder="/shop"
                />
              </div>
            </div>
          )}
        </div>

        {/* Save */}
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
