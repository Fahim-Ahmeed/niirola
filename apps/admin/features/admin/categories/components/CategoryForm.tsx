'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImagePlus, X } from 'lucide-react';

import type { AdminCategory } from '../types/category.types';

export interface CategoryFormData {
  name: string;
  slug: string;
  description: string;
  image?: {
    mediaId: string;
    alt?: string;
  };
  isActive: boolean;
}

interface CategoryFormProps {
  category?: AdminCategory;

  image?: {
    mediaId: string;
    alt?: string;
  };

  imagePreviewUrl?: string;

  isSubmitting?: boolean;

  onSubmit: (data: CategoryFormData) => void;

  onCancel: () => void;

  onOpenMediaPicker: () => void;

  onRemoveImage: () => void;
}

/*
 * ============================================================
 * SLUGIFY
 * ============================================================
 */

const slugify = (value: string): string => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

export default function CategoryForm({
  category,
  image,
  imagePreviewUrl = '',
  isSubmitting = false,
  onSubmit,
  onCancel,
  onOpenMediaPicker,
  onRemoveImage,
}: CategoryFormProps) {
  const isEditMode = Boolean(category);

  /*
   * ============================================================
   * FORM STATE
   * ============================================================
   */

  const [name, setName] = useState(category?.name ?? '');

  const [slug, setSlug] = useState(category?.slug ?? '');

  const [description, setDescription] = useState(category?.description ?? '');

  /*
   * Status is only editable during creation.
   *
   * In edit mode, activation/deactivation must go through
   * the dedicated activate/deactivate API endpoints so that
   * backend business rules cannot be bypassed.
   */
  const [isActive, setIsActive] = useState(category?.isActive ?? true);

  /*
   * Existing category slug should not automatically change
   * when the name is edited.
   */
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(isEditMode);

  /*
   * ============================================================
   * NAME
   * ============================================================
   */

  const handleNameChange = (value: string) => {
    setName(value);

    if (!isSlugManuallyEdited) {
      setSlug(slugify(value));
    }
  };

  /*
   * ============================================================
   * SLUG
   * ============================================================
   */

  const handleSlugChange = (value: string) => {
    setIsSlugManuallyEdited(true);
    setSlug(slugify(value));
  };

  /*
   * ============================================================
   * SUBMIT
   * ============================================================
   */

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSubmit({
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim(),
      image,
      isActive,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* ======================================================
          BASIC INFORMATION
      ======================================================= */}

      <section className="rounded-2xl border border-[#E1E7E2] bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-[#164536]">Category Information</h2>

          <p className="mt-1 text-sm text-[#6F8075]">
            {isEditMode
              ? 'Update the category information below.'
              : 'Add the basic information for your new category.'}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Name */}

          <div>
            <label
              htmlFor="category-name"
              className="mb-1.5 block text-sm font-medium text-[#263A31]"
            >
              Category Name
              <span className="ml-1 text-[#B9827D]">*</span>
            </label>

            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              placeholder="e.g. Lipstick"
              maxLength={100}
              required
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#DCE4DE] bg-white px-3.5 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ADA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F5F7F5]"
            />

            <p className="mt-1.5 text-xs text-[#8A9990]">{name.length}/100 characters</p>
          </div>

          {/* Slug */}

          <div>
            <label
              htmlFor="category-slug"
              className="mb-1.5 block text-sm font-medium text-[#263A31]"
            >
              Slug
              <span className="ml-1 text-[#B9827D]">*</span>
            </label>

            <input
              id="category-slug"
              type="text"
              value={slug}
              onChange={(event) => handleSlugChange(event.target.value)}
              placeholder="e.g. lipstick"
              maxLength={120}
              required
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#DCE4DE] bg-white px-3.5 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ADA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F5F7F5]"
            />

            <p className="mt-1.5 text-xs text-[#8A9990]">
              Lowercase letters, numbers, and hyphens only.
            </p>
          </div>
        </div>

        {/* Description */}

        <div className="mt-5">
          <label
            htmlFor="category-description"
            className="mb-1.5 block text-sm font-medium text-[#263A31]"
          >
            Description
          </label>

          <textarea
            id="category-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe this category..."
            maxLength={500}
            rows={5}
            disabled={isSubmitting}
            className="w-full resize-none rounded-xl border border-[#DCE4DE] bg-white px-3.5 py-2.5 text-sm text-[#263A31] outline-none transition placeholder:text-[#A0ADA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F5F7F5]"
          />

          <p className="mt-1.5 text-right text-xs text-[#8A9990]">{description.length}/500</p>
        </div>
      </section>

      {/* ======================================================
          CATEGORY IMAGE
      ======================================================= */}

      <section className="rounded-2xl border border-[#E1E7E2] bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-[#164536]">Category Image</h2>

          <p className="mt-1 text-sm text-[#6F8075]">Select one image from the Media Library.</p>
        </div>

        {imagePreviewUrl ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-2xl border border-[#E1E7E2] bg-[#E8F1EC]">
              <Image
                src={imagePreviewUrl}
                alt={image?.alt || name || 'Category image'}
                fill
                sizes="128px"
                className="object-cover"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenMediaPicker}
                disabled={isSubmitting}
                className="rounded-xl border border-[#DCE4DE] px-4 py-2.5 text-sm font-medium text-[#1F5C45] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Change Image
              </button>

              <button
                type="button"
                onClick={onRemoveImage}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#F0D7D4] px-4 py-2.5 text-sm font-medium text-[#B9827D] transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={16} />
                Remove
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenMediaPicker}
            disabled={isSubmitting}
            className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9D6CD] bg-[#F8FAF8] px-6 py-10 text-center transition hover:border-[#1F5C45] hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F1EC] text-[#1F5C45]">
              <ImagePlus size={22} />
            </span>

            <span className="text-sm font-semibold text-[#263A31]">Select Category Image</span>

            <span className="mt-1 text-xs text-[#6F8075]">
              Choose an image from your Media Library
            </span>
          </button>
        )}
      </section>

      {/* ======================================================
          STATUS
      ======================================================= */}

      <section className="rounded-2xl border border-[#E1E7E2] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#164536]">Category Status</h2>

            <p className="mt-1 text-sm text-[#6F8075]">
              {isEditMode
                ? 'Category status is managed separately to enforce product rules.'
                : 'Inactive categories will not be available to customers.'}
            </p>
          </div>

          {isEditMode ? (
            <span
              className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                isActive ? 'bg-[#E8F1EC] text-[#1F5C45]' : 'bg-[#F6E9E7] text-[#B9827D]'
              }`}
            >
              {isActive ? 'Active' : 'Inactive'}
            </span>
          ) : (
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((current) => !current)}
              disabled={isSubmitting}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                isActive ? 'bg-[#1F5C45]' : 'bg-[#C8D1CB]'
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                  isActive ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          )}
        </div>

        {!isEditMode && (
          <div className="mt-4">
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                isActive ? 'bg-[#E8F1EC] text-[#1F5C45]' : 'bg-[#F6E9E7] text-[#B9827D]'
              }`}
            >
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        )}
      </section>

      {/* ======================================================
          ACTIONS
      ======================================================= */}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-xl border border-[#DCE4DE] px-5 py-2.5 text-sm font-semibold text-[#4F6258] transition hover:bg-[#F8FAF8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-[#1F5C45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : isEditMode ? 'Update Category' : 'Create Category'}
        </button>
      </div>
    </form>
  );
}
