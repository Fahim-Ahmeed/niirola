'use client';

import { X } from 'lucide-react';

import ProductVariantForm from './ProductVariantForm';

import type { ProductVariantFormValue } from '../types/product-variant.types';

interface ProductVariantModalProps {
  mode: 'create' | 'edit';
  value: ProductVariantFormValue;
  isSubmitting?: boolean;
  onChange: (value: ProductVariantFormValue) => void;
  onSubmit: () => void;
  onClose: () => void;
}

export default function ProductVariantModal({
  mode,
  value,
  isSubmitting = false,
  onChange,
  onSubmit,
  onClose,
}: ProductVariantModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#F8FAF8] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E1E7E2] bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[#164536]">
              {mode === 'create' ? 'Add Product Variant' : 'Edit Product Variant'}
            </h2>

            <p className="mt-1 text-xs text-[#7A8981]">
              {mode === 'create'
                ? 'Add pricing, inventory, SKU, and variant attributes.'
                : 'Update pricing, inventory, SKU, and variant attributes.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="rounded-lg p-2 text-[#7A8981] transition hover:bg-[#F3F6F4] hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-4 sm:p-5">
          <ProductVariantForm
            value={value}
            index={0}
            canRemove={false}
            disabled={isSubmitting}
            onChange={onChange}
            onRemove={() => undefined}
          />
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#E1E7E2] bg-white px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm font-semibold text-[#43564B] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting}
            className="rounded-xl bg-[#1F5C45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? mode === 'create'
                ? 'Creating...'
                : 'Saving...'
              : mode === 'create'
                ? 'Create Variant'
                : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
