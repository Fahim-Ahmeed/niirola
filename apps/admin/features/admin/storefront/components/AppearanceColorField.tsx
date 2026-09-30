'use client';

import { RotateCcw } from 'lucide-react';

interface AppearanceColorFieldProps {
  label: string;
  value?: string | null;
  onChange: (value: string | null) => void;
  allowTransparent?: boolean;
}

const isHexColor = (value?: string | null): boolean => {
  if (!value) return false;

  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value);
};

export default function AppearanceColorField({
  label,
  value,
  onChange,
  allowTransparent = false,
}: AppearanceColorFieldProps) {
  const normalizedValue = value ?? '';

  const colorValue = isHexColor(normalizedValue) ? normalizedValue : '#000000';

  const handleTextChange = (nextValue: string) => {
    if (nextValue === '') {
      onChange(null);
      return;
    }

    onChange(nextValue);
  };

  const handleColorChange = (nextValue: string) => {
    onChange(nextValue);
  };

  const handleReset = () => {
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-medium text-gray-700">{label}</label>

        {value !== undefined && value !== null && value !== '' && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 transition hover:text-orange-600"
          >
            <RotateCcw className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="color"
          value={colorValue}
          onChange={(event) => handleColorChange(event.target.value)}
          className="h-10 w-12 cursor-pointer rounded-lg border border-gray-300 bg-white p-1"
          aria-label={`${label} color picker`}
        />

        <input
          type="text"
          value={normalizedValue}
          onChange={(event) => handleTextChange(event.target.value)}
          placeholder={allowTransparent ? '#FFFFFF or transparent' : '#FFFFFF'}
          className="h-10 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
        />

        {allowTransparent && (
          <button
            type="button"
            onClick={() => onChange('transparent')}
            className={`h-10 rounded-lg border px-3 text-xs font-medium transition ${
              value === 'transparent'
                ? 'border-orange-500 bg-orange-50 text-orange-700'
                : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            Transparent
          </button>
        )}
      </div>
    </div>
  );
}
