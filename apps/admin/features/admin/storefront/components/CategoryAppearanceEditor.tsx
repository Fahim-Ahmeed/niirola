'use client';

import { RotateCcw } from 'lucide-react';

import AppearanceColorField from './AppearanceColorField';
import AppearanceOpacityField from './AppearanceOpacityField';
import type { CategoryAppearanceStyle } from '../types/storefront-appearance-override.types';

interface CategoryAppearanceEditorProps {
  value: CategoryAppearanceStyle;
  onChange: (value: CategoryAppearanceStyle) => void;
}

export default function CategoryAppearanceEditor({
  value,
  onChange,
}: CategoryAppearanceEditorProps) {
  const updateField = <K extends keyof CategoryAppearanceStyle>(
    key: K,
    nextValue: CategoryAppearanceStyle[K],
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
          <h4 className="text-sm font-semibold text-gray-900">Category Appearance</h4>

          <p className="mt-1 text-xs text-gray-500">
            Customize the appearance of this category card.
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

      {/* Card */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h5 className="text-sm font-semibold text-gray-900">Category Card</h5>

          <p className="mt-1 text-xs text-gray-500">
            Customize card background, border, title, and description.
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

      {/* Overlay */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h5 className="text-sm font-semibold text-gray-900">Image Overlay</h5>

          <p className="mt-1 text-xs text-gray-500">
            Control the category image overlay color and transparency.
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
    </div>
  );
}
