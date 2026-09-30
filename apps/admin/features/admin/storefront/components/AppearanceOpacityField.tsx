'use client';

import { RotateCcw } from 'lucide-react';

interface AppearanceOpacityFieldProps {
  label: string;
  value?: number | null;
  onChange: (value: number | null) => void;
  step?: number;
}

export default function AppearanceOpacityField({
  label,
  value,
  onChange,
  step = 0.05,
}: AppearanceOpacityFieldProps) {
  const percentage = typeof value === 'number' ? Math.round(value * 100) : 0;

  const handleChange = (nextValue: string) => {
    if (nextValue === '') {
      onChange(null);
      return;
    }

    const numericValue = Number(nextValue);

    if (Number.isNaN(numericValue)) return;

    const clampedValue = Math.min(1, Math.max(0, numericValue));

    onChange(clampedValue);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-medium text-gray-700">{label}</label>

        {value !== undefined && value !== null && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 transition hover:text-orange-600"
          >
            <RotateCcw className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={1}
          step={step}
          value={typeof value === 'number' ? value : 0}
          onChange={(event) => handleChange(event.target.value)}
          className="h-2 flex-1 cursor-pointer accent-orange-600"
        />

        <div className="flex h-10 w-20 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700">
          {percentage}%
        </div>
      </div>

      <p className="text-xs text-gray-400">
        Value: {typeof value === 'number' ? value.toFixed(2) : 'default'}
      </p>
    </div>
  );
}
