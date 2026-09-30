'use client';

import { RotateCcw } from 'lucide-react';

import AppearanceColorField from './AppearanceColorField';
import AppearanceOpacityField from './AppearanceOpacityField';

import type { BannerAppearanceStyle } from '../types/storefront-appearance-override.types';

interface BannerAppearanceEditorProps {
  value: BannerAppearanceStyle;
  onChange: (value: BannerAppearanceStyle) => void;
}

export default function BannerAppearanceEditor({ value, onChange }: BannerAppearanceEditorProps) {
  const updateField = <K extends keyof BannerAppearanceStyle>(
    key: K,
    nextValue: BannerAppearanceStyle[K],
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
          <h4 className="text-sm font-semibold text-gray-900">Banner Appearance</h4>

          <p className="mt-1 text-xs text-gray-500">
            Customize overlay, typography colors, and banner button appearance for this banner.
          </p>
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

      {/* Overlay */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h5 className="text-sm font-semibold text-gray-900">Overlay</h5>

          <p className="mt-1 text-xs text-gray-500">
            Control the banner image overlay color and transparency.
          </p>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <AppearanceColorField
            label="Overlay Color"
            value={value.overlayColor}
            onChange={(nextValue) => updateField('overlayColor', nextValue)}
          />

          <AppearanceOpacityField
            label="Overlay Opacity"
            value={value.overlayOpacity}
            onChange={(nextValue) => updateField('overlayOpacity', nextValue)}
          />
        </div>
      </div>

      {/* Content */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h5 className="text-sm font-semibold text-gray-900">Banner Content</h5>

          <p className="mt-1 text-xs text-gray-500">
            Customize colors used by banner heading and description.
          </p>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <AppearanceColorField
            label="Heading Color"
            value={value.headingColor}
            onChange={(nextValue) => updateField('headingColor', nextValue)}
          />

          <AppearanceColorField
            label="Description Color"
            value={value.descriptionColor}
            onChange={(nextValue) => updateField('descriptionColor', nextValue)}
          />
        </div>
      </div>

      {/* Button */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h5 className="text-sm font-semibold text-gray-900">Banner Button</h5>

          <p className="mt-1 text-xs text-gray-500">Customize the banner call-to-action button.</p>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <AppearanceColorField
            label="Button Background"
            value={value.buttonBackgroundColor}
            onChange={(nextValue) => updateField('buttonBackgroundColor', nextValue)}
          />

          <AppearanceColorField
            label="Button Text"
            value={value.buttonTextColor}
            onChange={(nextValue) => updateField('buttonTextColor', nextValue)}
          />

          <AppearanceColorField
            label="Button Border"
            value={value.buttonBorderColor}
            allowTransparent
            onChange={(nextValue) => updateField('buttonBorderColor', nextValue)}
          />
        </div>
      </div>
    </div>
  );
}
