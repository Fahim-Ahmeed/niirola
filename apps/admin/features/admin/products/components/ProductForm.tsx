'use client';

import { useMemo, useState } from 'react';
import { Loader2, Save, X } from 'lucide-react';

import type { AdminProduct } from '../types/product.types';
import type { CreateProductPayload, UpdateProductPayload } from '../services/product.api';

import ProductImageSelector, { type ProductImageSelection } from './ProductImageSelector';

import type { AdminMedia } from '@/features/admin/media/types/media.types';

interface ProductFormProps {
  product?: AdminProduct | null;

  brands: {
    _id: string;
    name: string;
  }[];

  categories: {
    _id: string;
    name: string;
  }[];

  mediaItems?: AdminMedia[];
  isMediaLoading?: boolean;

  isSubmitting?: boolean;

  onSubmit: (payload: CreateProductPayload | UpdateProductPayload) => Promise<void> | void;

  onCancel?: () => void;
}

interface FormState {
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: string;
  isActive: boolean;
}

interface FormErrors {
  name?: string;
  slug?: string;
  description?: string;
  brand?: string;
  category?: string;
  images?: string;
}

const createInitialState = (product?: AdminProduct | null): FormState => ({
  name: product?.name ?? '',
  slug: product?.slug ?? '',
  description: product?.description ?? '',
  brand: product?.brand?._id ?? '',
  category: product?.category?._id ?? '',
  isActive: product?.isActive ?? true,
});

const createInitialImages = (product?: AdminProduct | null): ProductImageSelection[] => {
  if (!product?.images?.length) {
    return [];
  }

  return [...product.images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((image, index) => ({
      mediaId: image.mediaId,
      alt: image.alt,
      isPrimary: image.isPrimary,
      sortOrder: index,
    }));
};

const createSlug = (value: string): string => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

export default function ProductForm({
  product,
  brands,
  categories,
  mediaItems = [],
  isMediaLoading = false,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const isEditMode = Boolean(product);

  const [form, setForm] = useState<FormState>(() => createInitialState(product));

  const [images, setImages] = useState<ProductImageSelection[]>(() => createInitialImages(product));

  const [errors, setErrors] = useState<FormErrors>({});

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEditMode);

  const selectedBrand = useMemo(
    () => brands.find((brand) => brand._id === form.brand),
    [brands, form.brand],
  );

  const selectedCategory = useMemo(
    () => categories.find((category) => category._id === form.category),
    [categories, form.category],
  );

  const handleChange = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  };

  const handleNameChange = (value: string) => {
    setForm((current) => ({
      ...current,
      name: value,
      slug: slugManuallyEdited ? current.slug : createSlug(value),
    }));

    setErrors((current) => ({
      ...current,
      name: undefined,
      slug: undefined,
    }));
  };

  const handleImagesChange = (nextImages: ProductImageSelection[]) => {
    setImages(nextImages);

    setErrors((current) => ({
      ...current,
      images: undefined,
    }));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Product name must be at least 2 characters.';
    } else if (form.name.trim().length > 150) {
      nextErrors.name = 'Product name must not exceed 150 characters.';
    }

    if (!form.slug.trim()) {
      nextErrors.slug = 'Slug is required.';
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
      nextErrors.slug = 'Use lowercase letters, numbers, and hyphens only.';
    }

    if (form.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }

    if (!form.brand) {
      nextErrors.brand = 'Please select a brand.';
    }

    if (!form.category) {
      nextErrors.category = 'Please select a category.';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const payload: CreateProductPayload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      brand: form.brand,
      category: form.category,
      images: images.map((image, index) => ({
        mediaId: image.mediaId,
        alt: image.alt?.trim() || undefined,
        isPrimary: image.isPrimary,
        sortOrder: index,
      })),
      isActive: form.isActive,
    };

    await onSubmit(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E1E7E2] bg-white shadow-sm"
    >
      {/* Header */}

      <div className="flex items-center justify-between border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-[#164536]">
            {isEditMode ? 'Edit product' : 'Create product'}
          </h2>

          <p className="mt-1 text-xs text-[#6F8075]">
            {isEditMode
              ? 'Update the product information and images.'
              : 'Add the information and images for a new product.'}
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close"
            className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Body */}

      <div className="space-y-6 px-5 py-5 sm:px-6">
        {/* Basic information */}

        <div className="space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-[#164536]">Basic information</h3>

            <p className="mt-1 text-xs text-[#8A9990]">
              Core information used across the storefront and admin panel.
            </p>
          </div>

          {/* Name */}

          <div>
            <label
              htmlFor="product-name"
              className="mb-1.5 block text-sm font-medium text-[#263A31]"
            >
              Product name
            </label>

            <input
              id="product-name"
              type="text"
              value={form.name}
              onChange={(event) => handleNameChange(event.target.value)}
              disabled={isSubmitting}
              placeholder="e.g. Velvet Matte Liquid Lipstick"
              className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7] ${
                errors.name
                  ? 'border-[#B9827D] focus:border-[#B9827D]'
                  : 'border-[#E1E7E2] focus:border-[#1F5C45]'
              }`}
            />

            {errors.name && <p className="mt-1.5 text-xs text-[#B9827D]">{errors.name}</p>}
          </div>

          {/* Slug */}

          <div>
            <label
              htmlFor="product-slug"
              className="mb-1.5 block text-sm font-medium text-[#263A31]"
            >
              Slug
            </label>

            <input
              id="product-slug"
              type="text"
              value={form.slug}
              onChange={(event) => {
                setSlugManuallyEdited(true);

                handleChange('slug', event.target.value.toLowerCase().replace(/\s+/g, '-'));
              }}
              disabled={isSubmitting}
              placeholder="velvet-matte-liquid-lipstick"
              className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7] ${
                errors.slug
                  ? 'border-[#B9827D] focus:border-[#B9827D]'
                  : 'border-[#E1E7E2] focus:border-[#1F5C45]'
              }`}
            />

            {errors.slug ? (
              <p className="mt-1.5 text-xs text-[#B9827D]">{errors.slug}</p>
            ) : (
              <p className="mt-1.5 text-xs text-[#8A9990]">Used in the product URL.</p>
            )}
          </div>

          {/* Brand + Category */}

          <div className="grid gap-5 md:grid-cols-2">
            {/* Brand */}

            <div>
              <label
                htmlFor="product-brand"
                className="mb-1.5 block text-sm font-medium text-[#263A31]"
              >
                Brand
              </label>

              <select
                id="product-brand"
                value={form.brand}
                onChange={(event) => handleChange('brand', event.target.value)}
                disabled={isSubmitting}
                className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-[#263A31] outline-none transition focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7] ${
                  errors.brand
                    ? 'border-[#B9827D] focus:border-[#B9827D]'
                    : 'border-[#E1E7E2] focus:border-[#1F5C45]'
                }`}
              >
                <option value="">Select brand</option>

                {brands.map((brand) => (
                  <option key={brand._id} value={brand._id}>
                    {brand.name}
                  </option>
                ))}
              </select>

              {selectedBrand && (
                <p className="mt-1.5 text-xs text-[#8A9990]">Selected: {selectedBrand.name}</p>
              )}

              {errors.brand && <p className="mt-1.5 text-xs text-[#B9827D]">{errors.brand}</p>}
            </div>

            {/* Category */}

            <div>
              <label
                htmlFor="product-category"
                className="mb-1.5 block text-sm font-medium text-[#263A31]"
              >
                Category
              </label>

              <select
                id="product-category"
                value={form.category}
                onChange={(event) => handleChange('category', event.target.value)}
                disabled={isSubmitting}
                className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-[#263A31] outline-none transition focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7] ${
                  errors.category
                    ? 'border-[#B9827D] focus:border-[#B9827D]'
                    : 'border-[#E1E7E2] focus:border-[#1F5C45]'
                }`}
              >
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>

              {selectedCategory && (
                <p className="mt-1.5 text-xs text-[#8A9990]">Selected: {selectedCategory.name}</p>
              )}

              {errors.category && (
                <p className="mt-1.5 text-xs text-[#B9827D]">{errors.category}</p>
              )}
            </div>
          </div>

          {/* Description */}

          <div>
            <label
              htmlFor="product-description"
              className="mb-1.5 block text-sm font-medium text-[#263A31]"
            >
              Description
            </label>

            <textarea
              id="product-description"
              value={form.description}
              onChange={(event) => handleChange('description', event.target.value)}
              disabled={isSubmitting}
              rows={6}
              placeholder="Describe the product..."
              className={`w-full resize-y rounded-xl border bg-white px-3.5 py-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7] ${
                errors.description
                  ? 'border-[#B9827D] focus:border-[#B9827D]'
                  : 'border-[#E1E7E2] focus:border-[#1F5C45]'
              }`}
            />

            <div className="mt-1.5 flex items-center justify-between">
              {errors.description ? (
                <p className="text-xs text-[#B9827D]">{errors.description}</p>
              ) : (
                <span />
              )}

              <span className="text-xs text-[#8A9990]">{form.description.length} characters</span>
            </div>
          </div>
        </div>

        {/* Images */}

        <div className="border-t border-[#E8ECE9] pt-6">
          <ProductImageSelector
            value={images}
            onChange={handleImagesChange}
            mediaItems={mediaItems}
            isLoading={isMediaLoading}
            disabled={isSubmitting}
          />

          {errors.images && <p className="mt-2 text-xs text-[#B9827D]">{errors.images}</p>}
        </div>

        {/* Status */}

        <div className="rounded-xl border border-[#E8ECE9] bg-[#F8FAF8] p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => handleChange('isActive', event.target.checked)}
              disabled={isSubmitting}
              className="mt-0.5 h-4 w-4 rounded border-[#C8D2CC] accent-[#1F5C45]"
            />

            <span>
              <span className="block text-sm font-medium text-[#263A31]">Active product</span>

              <span className="mt-0.5 block text-xs text-[#6F8075]">
                Active products can be displayed and purchased from the storefront.
              </span>
            </span>
          </label>
        </div>
      </div>

      {/* Footer */}

      <div className="flex flex-col-reverse gap-3 border-t border-[#E8ECE9] px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="h-10 rounded-xl border border-[#DDE4DF] px-4 text-sm font-medium text-[#52645A] transition hover:bg-[#F7F9F7] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              {isEditMode ? 'Updating...' : 'Creating...'}
            </>
          ) : (
            <>
              <Save size={16} />
              {isEditMode ? 'Update product' : 'Create product'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
