'use client';

import { RotateCcw } from 'lucide-react';

import AppearanceColorField from './AppearanceColorField';
import type { BrandAppearanceStyle } from '../types/storefront-appearance-override.types';

interface BrandAppearanceEditorProps {
  value: BrandAppearanceStyle;
  onChange: (value: BrandAppearanceStyle) => void;
}

export default function BrandAppearanceEditor({ value, onChange }: BrandAppearanceEditorProps) {
  const updateField = <K extends keyof BrandAppearanceStyle>(
    key: K,
    nextValue: BrandAppearanceStyle[K],
  ) => {
    onChange({
      ...value,
      [key]: nextValue,
    });
  };

  const clearAll = () => {
    onChange({});
  };

  const hasSettings = Object.keys(value).length > 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h4 className="text-sm font-semibold text-gray-900">Brand Appearance</h4>

          <p className="mt-1 text-xs text-gray-500">Customize the appearance of this brand card.</p>
        </div>

        {hasSettings && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear All
          </button>
        )}
      </div>

      {/* Brand Card */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h5 className="text-sm font-semibold text-gray-900">Brand Card</h5>

          <p className="mt-1 text-xs text-gray-500">
            Customize the card background, border, title, and description.
          </p>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <AppearanceColorField
            label="Card Background"
            value={value.cardBackgroundColor}
            onChange={(nextValue) => updateField('cardBackgroundColor', nextValue)}
          />

          <AppearanceColorField
            label="Card Border"
            value={value.cardBorderColor}
            allowTransparent
            onChange={(nextValue) => updateField('cardBorderColor', nextValue)}
          />

          <AppearanceColorField
            label="Title"
            value={value.titleColor}
            onChange={(nextValue) => updateField('titleColor', nextValue)}
          />

          <AppearanceColorField
            label="Description"
            value={value.descriptionColor}
            onChange={(nextValue) => updateField('descriptionColor', nextValue)}
          />
        </div>
      </div>

      {/* Logo */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h5 className="text-sm font-semibold text-gray-900">Brand Logo</h5>

          <p className="mt-1 text-xs text-gray-500">
            Customize the background behind the brand logo.
          </p>
        </div>

        <div className="p-5">
          <div className="max-w-md">
            <AppearanceColorField
              label="Logo Background"
              value={value.logoBackgroundColor}
              onChange={(nextValue) => updateField('logoBackgroundColor', nextValue)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
