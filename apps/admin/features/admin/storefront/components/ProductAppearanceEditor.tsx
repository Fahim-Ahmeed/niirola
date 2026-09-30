'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import AppearanceColorField from './AppearanceColorField';

import type {
  ProductAppearanceStyle,
  ProductCardAppearanceStyle,
  ProductDetailsAppearanceStyle,
} from '../types/storefront-appearance-override.types';

interface ProductAppearanceEditorProps {
  value: ProductAppearanceStyle;
  onChange: (value: ProductAppearanceStyle) => void;
}

type ProductSection = 'card' | 'details';

const updateObject = <T extends object>(
  current: T | undefined,
  key: keyof T,
  value: T[keyof T] | null,
): T => {
  return {
    ...(current ?? {}),
    [key]: value,
  } as T;
};

export default function ProductAppearanceEditor({ value, onChange }: ProductAppearanceEditorProps) {
  const [openSection, setOpenSection] = useState<ProductSection>('card');

  const card = value.card ?? {};
  const details = value.details ?? {};

  const updateCard = (key: keyof ProductCardAppearanceStyle, nextValue: string | null) => {
    onChange({
      ...value,
      card: updateObject(card, key, nextValue),
    });
  };

  const updateDetails = (key: keyof ProductDetailsAppearanceStyle, nextValue: string | null) => {
    onChange({
      ...value,
      details: updateObject(details, key, nextValue),
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gray-200 bg-white">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === 'card' ? 'details' : 'card')}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        >
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Product Card</h4>
            <p className="mt-1 text-xs text-gray-500">
              Customize product cards shown across the storefront.
            </p>
          </div>

          <ChevronDown
            className={`h-5 w-5 text-gray-400 transition ${
              openSection === 'card' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSection === 'card' && (
          <div className="grid gap-5 border-t border-gray-200 p-5 md:grid-cols-2">
            <AppearanceColorField
              label="Card Background"
              value={card.cardBackgroundColor}
              onChange={(nextValue) => updateCard('cardBackgroundColor', nextValue)}
            />

            <AppearanceColorField
              label="Card Border"
              value={card.cardBorderColor}
              allowTransparent
              onChange={(nextValue) => updateCard('cardBorderColor', nextValue)}
            />

            <AppearanceColorField
              label="Title"
              value={card.titleColor}
              onChange={(nextValue) => updateCard('titleColor', nextValue)}
            />

            <AppearanceColorField
              label="Description"
              value={card.descriptionColor}
              onChange={(nextValue) => updateCard('descriptionColor', nextValue)}
            />

            <AppearanceColorField
              label="Price"
              value={card.priceColor}
              onChange={(nextValue) => updateCard('priceColor', nextValue)}
            />

            <AppearanceColorField
              label="Discount Price"
              value={card.discountPriceColor}
              onChange={(nextValue) => updateCard('discountPriceColor', nextValue)}
            />

            <AppearanceColorField
              label="Badge Background"
              value={card.badgeBackgroundColor}
              onChange={(nextValue) => updateCard('badgeBackgroundColor', nextValue)}
            />

            <AppearanceColorField
              label="Badge Text"
              value={card.badgeTextColor}
              onChange={(nextValue) => updateCard('badgeTextColor', nextValue)}
            />

            <AppearanceColorField
              label="Button Background"
              value={card.buttonBackgroundColor}
              onChange={(nextValue) => updateCard('buttonBackgroundColor', nextValue)}
            />

            <AppearanceColorField
              label="Button Text"
              value={card.buttonTextColor}
              onChange={(nextValue) => updateCard('buttonTextColor', nextValue)}
            />
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === 'details' ? 'card' : 'details')}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        >
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Product Details</h4>
            <p className="mt-1 text-xs text-gray-500">
              Customize the individual product details page.
            </p>
          </div>

          <ChevronDown
            className={`h-5 w-5 text-gray-400 transition ${
              openSection === 'details' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSection === 'details' && (
          <div className="grid gap-5 border-t border-gray-200 p-5 md:grid-cols-2">
            <AppearanceColorField
              label="Background"
              value={details.backgroundColor}
              onChange={(nextValue) => updateDetails('backgroundColor', nextValue)}
            />

            <AppearanceColorField
              label="Title"
              value={details.titleColor}
              onChange={(nextValue) => updateDetails('titleColor', nextValue)}
            />

            <AppearanceColorField
              label="Description"
              value={details.descriptionColor}
              onChange={(nextValue) => updateDetails('descriptionColor', nextValue)}
            />

            <AppearanceColorField
              label="Price"
              value={details.priceColor}
              onChange={(nextValue) => updateDetails('priceColor', nextValue)}
            />

            <AppearanceColorField
              label="Discount Price"
              value={details.discountPriceColor}
              onChange={(nextValue) => updateDetails('discountPriceColor', nextValue)}
            />

            <AppearanceColorField
              label="Button Background"
              value={details.buttonBackgroundColor}
              onChange={(nextValue) => updateDetails('buttonBackgroundColor', nextValue)}
            />

            <AppearanceColorField
              label="Button Text"
              value={details.buttonTextColor}
              onChange={(nextValue) => updateDetails('buttonTextColor', nextValue)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
