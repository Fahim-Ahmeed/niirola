'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import type {
  StorefrontSettings,
  StorefrontThemeSettings,
} from '../types/storefront-settings.types';

interface ThemeSettingsProps {
  settings: StorefrontSettings;
}

type ThemeColorKey =
  | 'primaryColor'
  | 'secondaryColor'
  | 'accentColor'
  | 'backgroundColor'
  | 'textColor'
  | 'buttonColor';

const THEME_FIELDS: {
  key: ThemeColorKey;
  label: string;
  description: string;
}[] = [
  {
    key: 'primaryColor',
    label: 'Primary Color',
    description: 'Main brand color used across the storefront.',
  },
  {
    key: 'secondaryColor',
    label: 'Secondary Color',
    description: 'Supporting dark or secondary brand color.',
  },
  {
    key: 'accentColor',
    label: 'Accent Color',
    description: 'Accent color for highlights and decorative elements.',
  },
  {
    key: 'backgroundColor',
    label: 'Background Color',
    description: 'Main storefront background color.',
  },
  {
    key: 'textColor',
    label: 'Text Color',
    description: 'Default text color across the storefront.',
  },
  {
    key: 'buttonColor',
    label: 'Button Color',
    description: 'Primary color used for storefront buttons.',
  },
];

const isValidHexColor = (value: string): boolean =>
  /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(value.trim()) ||
  value.trim().toLowerCase() === 'transparent';
export default function ThemeSettings({ settings }: ThemeSettingsProps) {
  const [updateStorefrontSettings, { isLoading: isSaving }] = useUpdateStorefrontSettingsMutation();

  const [theme, setTheme] = useState<StorefrontThemeSettings>({
    ...settings.theme,
  });

  const handleColorChange = (key: ThemeColorKey, value: string) => {
    setTheme((currentTheme) => ({
      ...currentTheme,
      [key]: value,
    }));
  };
  const validateThemeColors = (value: unknown, path = 'theme'): string[] => {
    const errors: string[] = [];

    if (!value || typeof value !== 'object') {
      return errors;
    }

    for (const [key, child] of Object.entries(value)) {
      const currentPath = `${path}.${key}`;

      if (
        typeof child === 'string' &&
        key.toLowerCase().includes('color') &&
        !isValidHexColor(child.trim())
      ) {
        errors.push(`${currentPath}: ${JSON.stringify(child)}`);
        continue;
      }

      if (child && typeof child === 'object') {
        errors.push(...validateThemeColors(child, currentPath));
      }
    }

    return errors;
  };
  const handleSave = async () => {
    const colorErrors = validateThemeColors(theme);

    if (colorErrors.length > 0) {
      console.error('Invalid theme colors:', colorErrors);

      toast.error('Invalid theme color. Check the browser console.');
      return;
    }
    try {
      await updateStorefrontSettings({
        theme,
      }).unwrap();

      toast.success('Theme settings updated successfully.');
    } catch (error) {
      /*
       * API errors are already handled by apiToastMiddleware.
       * Do not show another error toast here.
       */
      console.error('Failed to update theme settings:', error);
    }
  };

  return (
    <div className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-[#E8EFEB] px-6 py-5">
        <h2 className="text-lg font-semibold text-[#164536]">Theme Settings</h2>

        <p className="mt-1 text-sm text-[#64748B]">
          Manage the main colors of your customer storefront.
        </p>
      </div>

      <div className="space-y-6 p-6">
        {/* Color Fields */}
        <div className="grid gap-5 md:grid-cols-2">
          {THEME_FIELDS.map((field) => {
            const value = theme[field.key];

            return (
              <div key={field.key} className="rounded-xl border border-[#DCE9E3] bg-[#F8FAF9] p-5">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-[#164536]">{field.label}</h3>

                  <p className="mt-1 text-xs leading-5 text-[#64748B]">{field.description}</p>
                </div>

                <div className="flex items-center gap-3">
                  {/* Color Picker */}
                  <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-[#D5E2DC] bg-white">
                    <input
                      type="color"
                      value={isValidHexColor(value) ? value : '#000000'}
                      onChange={(event) =>
                        handleColorChange(field.key, event.target.value.toUpperCase())
                      }
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />

                    <div
                      className="h-full w-full"
                      style={{
                        backgroundColor: isValidHexColor(value) ? value : '#000000',
                      }}
                    />
                  </div>

                  {/* Hex Input */}
                  <div className="flex-1">
                    <input
                      type="text"
                      value={value}
                      onChange={(event) => handleColorChange(field.key, event.target.value)}
                      placeholder="#1F5C45"
                      maxLength={7}
                      className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 font-mono text-sm uppercase text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Preview */}
        <div className="rounded-xl border border-[#DCE9E3] bg-[#F8FAF9] p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#164536]">Theme Preview</h3>

            <p className="mt-1 text-xs text-[#64748B]">
              Preview how the selected colors work together.
            </p>
          </div>

          <div
            className="overflow-hidden rounded-xl border"
            style={{
              backgroundColor: theme.backgroundColor,
              color: theme.textColor,
              borderColor: theme.secondaryColor,
            }}
          >
            <div
              className="px-5 py-4"
              style={{
                backgroundColor: theme.primaryColor,
                color: '#FFFFFF',
              }}
            >
              <p className="text-sm font-semibold">Niirola Storefront</p>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p
                  className="text-lg font-semibold"
                  style={{
                    color: theme.secondaryColor,
                  }}
                >
                  Beauty made simple.
                </p>

                <p
                  className="mt-1 text-sm"
                  style={{
                    color: theme.textColor,
                  }}
                >
                  Your storefront theme preview.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-white"
                  style={{
                    backgroundColor: theme.buttonColor,
                  }}
                >
                  Shop Now
                </button>

                <span
                  className="rounded-full px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: theme.accentColor,
                    color: '#FFFFFF',
                  }}
                >
                  Accent
                </span>
              </div>
            </div>
          </div>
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
