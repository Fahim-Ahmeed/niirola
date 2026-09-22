'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

import type { MediaFolder } from '@/features/admin/media/types/media.types';

import VariantImageSelector from './VariantImageSelector';

import type { ProductVariantFormValue } from '../types/product-variant.types';

interface ProductVariantFormProps {
  value: ProductVariantFormValue;
  index: number;
  canRemove: boolean;
  disabled?: boolean;
  variantMediaFolder?: MediaFolder;
  onChange: (value: ProductVariantFormValue) => void;
  onRemove: () => void;
}

interface AttributeEntry {
  id: string;
  key: string;
  value: string;
}

const createAttributeEntry = (): AttributeEntry => ({
  id: crypto.randomUUID(),
  key: '',
  value: '',
});

const getAttributeEntries = (attributes?: Record<string, string>): AttributeEntry[] => {
  const entries = Object.entries(attributes ?? {});

  if (entries.length === 0) {
    return [createAttributeEntry()];
  }

  return entries.map(([key, value]) => ({
    id: crypto.randomUUID(),
    key,
    value,
  }));
};

const buildAttributes = (entries: AttributeEntry[]): Record<string, string> => {
  return entries.reduce<Record<string, string>>((result, entry) => {
    const key = entry.key.trim();
    const value = entry.value.trim();

    if (key && value) {
      result[key] = value;
    }

    return result;
  }, {});
};

export default function ProductVariantForm({
  value,
  index,
  canRemove,
  disabled = false,
  variantMediaFolder,
  onChange,
  onRemove,
}: ProductVariantFormProps) {
  const [attributeEntries, setAttributeEntries] = useState<AttributeEntry[]>(() =>
    getAttributeEntries(value.attributes),
  );

  const lastSyncedAttributesRef = useRef(JSON.stringify(value.attributes ?? {}));

  useEffect(() => {
    const serializedAttributes = JSON.stringify(value.attributes ?? {});

    if (serializedAttributes === lastSyncedAttributesRef.current) {
      return;
    }

    setAttributeEntries(getAttributeEntries(value.attributes));

    lastSyncedAttributesRef.current = serializedAttributes;
  }, [value.attributes]);

  const updateField = <K extends keyof ProductVariantFormValue>(
    field: K,
    fieldValue: ProductVariantFormValue[K],
  ) => {
    onChange({
      ...value,
      [field]: fieldValue,
    });
  };

  const handleAttributeChange = (
    attributeId: string,
    field: 'key' | 'value',
    fieldValue: string,
  ) => {
    const nextEntries = attributeEntries.map((entry) =>
      entry.id === attributeId
        ? {
            ...entry,
            [field]: fieldValue,
          }
        : entry,
    );

    setAttributeEntries(nextEntries);

    const attributes = buildAttributes(nextEntries);

    lastSyncedAttributesRef.current = JSON.stringify(attributes);

    onChange({
      ...value,
      attributes,
    });
  };

  const handleAddAttribute = () => {
    setAttributeEntries((currentEntries) => [...currentEntries, createAttributeEntry()]);
  };

  const handleRemoveAttribute = (attributeId: string) => {
    const nextEntries = attributeEntries.filter((entry) => entry.id !== attributeId);

    const finalEntries = nextEntries.length > 0 ? nextEntries : [createAttributeEntry()];

    setAttributeEntries(finalEntries);

    const attributes = buildAttributes(finalEntries);

    lastSyncedAttributesRef.current = JSON.stringify(attributes);

    onChange({
      ...value,
      attributes,
    });
  };

  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white p-5 shadow-sm">
      {/* HEADER */}

      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E8F1EC] text-xs font-bold text-[#1F5C45]">
              {index + 1}
            </span>

            <h3 className="text-sm font-semibold text-[#263A31]">Variant {index + 1}</h3>
          </div>

          <p className="mt-1 text-xs text-[#8A9990]">
            Configure SKU, pricing, inventory, and variant-specific attributes.
          </p>
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#B9827D] transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={14} />
            Remove
          </button>
        )}
      </div>

      {/* BASIC VARIANT INFORMATION */}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {/* SKU */}

        <div>
          <label
            htmlFor={`variant-${index}-sku`}
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            SKU
          </label>

          <input
            id={`variant-${index}-sku`}
            type="text"
            value={value.sku}
            onChange={(event) => updateField('sku', event.target.value.toUpperCase())}
            disabled={disabled}
            placeholder="e.g. NII-LIP-001"
            maxLength={100}
            className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-white px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
          />
        </div>

        {/* UNIT */}

        <div>
          <label
            htmlFor={`variant-${index}-unit`}
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Unit name
          </label>

          <input
            id={`variant-${index}-unit`}
            type="text"
            value={value.unitName}
            onChange={(event) => updateField('unitName', event.target.value)}
            disabled={disabled}
            placeholder="e.g. 10ml, 50g"
            maxLength={30}
            className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-white px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
          />
        </div>

        {/* SELLING PRICE */}

        <div>
          <label
            htmlFor={`variant-${index}-price`}
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Selling price
          </label>

          <input
            id={`variant-${index}-price`}
            type="number"
            min="0"
            step="0.01"
            value={value.price}
            onChange={(event) => updateField('price', event.target.value)}
            disabled={disabled}
            placeholder="e.g. 850"
            className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-white px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
          />
        </div>

        {/* DISCOUNT PRICE */}

        <div>
          <label
            htmlFor={`variant-${index}-discount`}
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Discount price
          </label>

          <input
            id={`variant-${index}-discount`}
            type="number"
            min="0"
            step="0.01"
            value={value.discountPrice}
            onChange={(event) => updateField('discountPrice', event.target.value)}
            disabled={disabled}
            placeholder="Optional"
            className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-white px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
          />
        </div>

        {/* BUYING PRICE */}

        <div>
          <label
            htmlFor={`variant-${index}-buying`}
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Buying price
          </label>

          <input
            id={`variant-${index}-buying`}
            type="number"
            min="0"
            step="0.01"
            value={value.buyingPrice}
            onChange={(event) => updateField('buyingPrice', event.target.value)}
            disabled={disabled}
            placeholder="e.g. 450"
            className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-white px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
          />
        </div>

        {/* STOCK */}

        <div>
          <label
            htmlFor={`variant-${index}-stock`}
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Stock quantity
          </label>

          <input
            id={`variant-${index}-stock`}
            type="number"
            min="0"
            step="1"
            value={value.stockQuantity}
            onChange={(event) => updateField('stockQuantity', event.target.value)}
            disabled={disabled}
            placeholder="e.g. 35"
            className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-white px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
          />
        </div>

        {/* LOW STOCK THRESHOLD */}

        <div>
          <label
            htmlFor={`variant-${index}-threshold`}
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Low stock threshold
          </label>

          <input
            id={`variant-${index}-threshold`}
            type="number"
            min="0"
            step="1"
            value={value.lowStockThreshold}
            onChange={(event) => updateField('lowStockThreshold', event.target.value)}
            disabled={disabled}
            placeholder="e.g. 5"
            className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-white px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
          />
        </div>

        {/* WEIGHT */}

        <div>
          <label
            htmlFor={`variant-${index}-weight`}
            className="mb-1.5 block text-xs font-semibold text-[#52645A]"
          >
            Weight (g)
          </label>

          <input
            id={`variant-${index}-weight`}
            type="number"
            min="1"
            step="1"
            value={value.weight}
            onChange={(event) => updateField('weight', event.target.value)}
            disabled={disabled}
            placeholder="e.g. 50"
            className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-white px-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
          />

          <p className="mt-1 text-[11px] text-[#8A9990]">Shipping weight in grams.</p>
        </div>

        {/* ACTIVE */}

        <div className="flex items-end">
          <label className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-xl border border-[#DDE5DF] px-3 text-sm text-[#52645A]">
            <input
              type="checkbox"
              checked={value.isActive}
              onChange={(event) => updateField('isActive', event.target.checked)}
              disabled={disabled}
              className="h-4 w-4 rounded border-[#BFCBC2] text-[#1F5C45] focus:ring-[#1F5C45]/20"
            />

            <span className="font-medium">Variant is active</span>
          </label>
        </div>
      </div>

      {/* ATTRIBUTES */}

      <div className="mt-5 rounded-xl border border-[#E8EDE9] bg-[#F8FAF8] p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-semibold text-[#263A31]">Variant attributes</h4>

            <p className="mt-0.5 text-[11px] text-[#8A9990]">Example: Color → Red, Size → 10ml</p>
          </div>

          <button
            type="button"
            onClick={handleAddAttribute}
            disabled={disabled}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#1F5C45] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={13} />
            Add
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {attributeEntries.map((entry) => (
            <div key={entry.id} className="flex gap-2">
              <input
                type="text"
                value={entry.key}
                onChange={(event) => handleAttributeChange(entry.id, 'key', event.target.value)}
                disabled={disabled}
                placeholder="Name"
                className="h-9 min-w-0 flex-1 rounded-lg border border-[#DDE5DF] bg-white px-3 text-xs text-[#263A31] outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F7F9F7]"
              />

              <input
                type="text"
                value={entry.value}
                onChange={(event) => handleAttributeChange(entry.id, 'value', event.target.value)}
                disabled={disabled}
                placeholder="Value"
                className="h-9 min-w-0 flex-1 rounded-lg border border-[#DDE5DF] bg-white px-3 text-xs text-[#263A31] outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F7F9F7]"
              />

              {attributeEntries.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveAttribute(entry.id)}
                  disabled={disabled}
                  aria-label="Remove attribute"
                  className="rounded-lg p-2 text-[#8A9990] transition hover:bg-[#F6E9E7] hover:text-[#B9827D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* VARIANT IMAGES */}

      <VariantImageSelector
        value={value.images ?? []}
        variantMediaFolder={variantMediaFolder}
        onChange={(images) => updateField('images', images)}
        disabled={disabled}
      />
    </section>
  );
}
