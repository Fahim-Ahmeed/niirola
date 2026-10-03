'use client';

import type {
  AdminBundle,
  CreateBundleItemPayload,
  CreateBundlePayload,
  BundleImagePayload,
} from '../types/bundle.types';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import BundleItemSelector from './bundle-item-selector';
import BundleImageSelector from './bundle-image-selector';
import ProductRichTextEditor from '@/features/admin/products/components/ProductRichTextEditor';
import { useCreateBundleMutation, useUpdateBundleMutation } from '../api/bundle.api';
import type { AdminMedia, MediaFolder } from '@/features/admin/media/types/media.types';
import { clearBundleDraft, loadBundleDraft, saveBundleDraft } from '../utils/bundleDraftStorage';
interface BundleCreateFormProps {
  mediaItems?: AdminMedia[];
  bundleMediaFolder?: MediaFolder;
  isMediaLoading?: boolean;
  onCancel?: () => void;
  initialBundle?: AdminBundle;
  bundleId?: string;
}

const emptySubscribe = () => () => {};
const getServerHydrationSnapshot = () => false;
const getClientHydrationSnapshot = () => true;

export default function BundleCreateForm({
  mediaItems = [],
  bundleMediaFolder,
  isMediaLoading = false,
  onCancel,
  initialBundle,
  bundleId,
}: BundleCreateFormProps) {
  const router = useRouter();

  const hydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const draft = hydrated ? loadBundleDraft(bundleId) : null;

  const [createBundle, { isLoading: isCreating }] = useCreateBundleMutation();

  const [updateBundle, { isLoading: isUpdating }] = useUpdateBundleMutation();

  const isLoading = isCreating || isUpdating;
  const isEditMode = Boolean(bundleId);

  const initialItems: CreateBundleItemPayload[] =
    initialBundle?.items.map((item) => ({
      productVariantId:
        typeof item.productVariant === 'string' ? item.productVariant : item.productVariant._id,
      quantity: item.quantity,
    })) ?? [];

  const initialImages: BundleImagePayload[] = initialBundle?.images ?? [];

  const hasDraft = Boolean(draft);
  const formatDateTimeLocal = (value?: string) => {
    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);

    return localDate.toISOString().slice(0, 16);
  };
  const [items, setItems] = useState<CreateBundleItemPayload[]>(
    hasDraft ? (draft?.items ?? []) : initialItems,
  );

  const [images, setImages] = useState<BundleImagePayload[]>(
    hasDraft ? (draft?.images ?? []) : initialImages,
  );

  const [name, setName] = useState(draft?.name ?? initialBundle?.name ?? '');

  const [slug, setSlug] = useState(draft?.slug ?? initialBundle?.slug ?? '');

  const [sku, setSku] = useState(draft?.sku ?? initialBundle?.sku ?? '');

  const [description, setDescription] = useState(
    draft?.description ?? initialBundle?.description ?? '',
  );

  const [sellingPrice, setSellingPrice] = useState(
    draft?.sellingPrice ?? (initialBundle ? String(initialBundle.sellingPrice) : ''),
  );

  const [startAt, setStartAt] = useState(
    draft?.startAt ?? (initialBundle ? formatDateTimeLocal(initialBundle.startAt) : ''),
  );

  const [endAt, setEndAt] = useState(
    draft?.endAt ?? (initialBundle ? formatDateTimeLocal(initialBundle.endAt) : ''),
  );

  useEffect(() => {
    if (!hydrated || isLoading) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      saveBundleDraft({
        name,
        slug,
        sku,
        description,
        images,
        items,
        sellingPrice,
        startAt,
        endAt,
        savedAt: Date.now(),
      });
    }, 500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    hydrated,
    isLoading,
    name,
    slug,
    sku,
    description,
    images,
    items,
    sellingPrice,
    startAt,
    endAt,
    bundleId,
  ]);

  if (!hydrated) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedSlug = slug.trim();
    const trimmedSku = sku.trim();
    const numericSellingPrice = Number(sellingPrice);

    if (!trimmedName) {
      toast.error('Bundle name is required.');
      return;
    }

    if (!trimmedSlug) {
      toast.error('Bundle slug is required.');
      return;
    }

    if (!trimmedSku) {
      toast.error('Bundle SKU is required.');
      return;
    }

    if (isMediaLoading) {
      toast.error('Please wait until the media library finishes loading.');
      return;
    }

    if (!bundleMediaFolder) {
      toast.error('Bundle media folder is unavailable. Please try again later.');
      return;
    }

    if (items.length === 0) {
      toast.error('Please add at least one product variant to the bundle.');
      return;
    }

    if (sellingPrice.trim() === '' || !Number.isFinite(numericSellingPrice)) {
      toast.error('Please enter a valid selling price.');
      return;
    }

    if (numericSellingPrice < 0) {
      toast.error('Selling price cannot be negative.');
      return;
    }

    if (startAt && endAt) {
      const startDate = new Date(startAt);
      const endDate = new Date(endAt);

      if (endDate <= startDate) {
        toast.error('End date must be greater than start date.');
        return;
      }
    }

    const payload: CreateBundlePayload = {
      name: trimmedName,
      slug: trimmedSlug,
      sku: trimmedSku,
      description: description.trim() || undefined,
      images: images.length > 0 ? images : undefined,
      items,
      sellingPrice: numericSellingPrice,
      startAt: startAt ? new Date(startAt).toISOString() : undefined,
      endAt: endAt ? new Date(endAt).toISOString() : undefined,
    };

    try {
      if (isEditMode && bundleId) {
        await updateBundle({
          bundleId,
          body: payload,
        }).unwrap();

        clearBundleDraft(bundleId);

        toast.success('Bundle updated successfully.');

        router.push(`/bundles/${bundleId}`);
      } else {
        await createBundle(payload).unwrap();

        clearBundleDraft();

        toast.success('Bundle created successfully.');

        router.push('/bundles');
      }
    } catch (error) {
      const message =
        typeof error === 'object' &&
        error !== null &&
        'data' in error &&
        typeof (error as { data?: { message?: string } }).data?.message === 'string'
          ? (error as { data: { message: string } }).data.message
          : isEditMode
            ? 'Failed to update bundle. Please try again.'
            : 'Failed to create bundle. Please try again.';

      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
        <h2 className="text-lg font-bold text-[#164536]">Basic Information</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {/* Bundle Name */}
          <div>
            <label htmlFor="bundle-name" className="mb-2 block text-sm font-medium text-[#43564B]">
              Bundle Name
            </label>

            <input
              id="bundle-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Everyday Beauty Bundle"
              required
              maxLength={150}
              className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            />
          </div>

          {/* Slug */}
          <div>
            <label htmlFor="bundle-slug" className="mb-2 block text-sm font-medium text-[#43564B]">
              Slug
            </label>

            <input
              id="bundle-slug"
              type="text"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="everyday-beauty-bundle"
              required
              maxLength={180}
              className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            />
          </div>

          {/* SKU */}
          <div>
            <label htmlFor="bundle-sku" className="mb-2 block text-sm font-medium text-[#43564B]">
              SKU
            </label>

            <input
              id="bundle-sku"
              type="text"
              value={sku}
              onChange={(event) => setSku(event.target.value)}
              placeholder="BUNDLE-BEAUTY-001"
              required
              maxLength={100}
              className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-3 text-sm uppercase text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            />
          </div>
        </div>

        {/* Description */}
        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium text-[#43564B]">Description</label>

          <ProductRichTextEditor
            value={description}
            onChange={setDescription}
            disabled={isLoading}
            placeholder="Write the full bundle description..."
            minHeight="220px"
            variant="full"
            mediaFolder={bundleMediaFolder}
          />

          <p className="mt-2 text-xs text-[#7A8981]">
            Use H2 headings to create collapsible sections on the customer bundle page.
          </p>
        </div>
      </section>

      {/* Bundle Images */}
      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
        <div>
          <h2 className="text-lg font-bold text-[#164536]">Bundle Images</h2>

          <p className="mt-1 text-sm text-[#7A8981]">Select images from the bundle media folder.</p>
        </div>

        <div className="mt-5">
          <BundleImageSelector
            value={images}
            onChange={setImages}
            mediaItems={mediaItems}
            bundleMediaFolder={bundleMediaFolder}
            isLoading={isMediaLoading}
            disabled={isLoading}
          />
        </div>
      </section>

      {/* Pricing */}
      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
        <h2 className="text-lg font-bold text-[#164536]">Pricing</h2>

        <div className="mt-5 max-w-md">
          <label
            htmlFor="bundle-selling-price"
            className="mb-2 block text-sm font-medium text-[#43564B]"
          >
            Selling Price
          </label>

          <input
            id="bundle-selling-price"
            type="number"
            min="0"
            step="0.01"
            value={sellingPrice}
            onChange={(event) => setSellingPrice(event.target.value)}
            placeholder="0"
            required
            className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
          />

          <p className="mt-2 text-xs text-[#7A8981]">
            Regular price will be calculated automatically from the selected variants.
          </p>
        </div>
      </section>

      {/* Schedule */}
      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
        <h2 className="text-lg font-bold text-[#164536]">Schedule</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {/* Start Date */}
          <div>
            <label
              htmlFor="bundle-start-at"
              className="mb-2 block text-sm font-medium text-[#43564B]"
            >
              Start Date
            </label>

            <input
              id="bundle-start-at"
              type="datetime-local"
              value={startAt}
              onChange={(event) => setStartAt(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            />
          </div>

          {/* End Date */}
          <div>
            <label
              htmlFor="bundle-end-at"
              className="mb-2 block text-sm font-medium text-[#43564B]"
            >
              End Date
            </label>

            <input
              id="bundle-end-at"
              type="datetime-local"
              value={endAt}
              onChange={(event) => setEndAt(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            />
          </div>
        </div>
      </section>

      {/* Bundle Items */}
      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
        <div>
          <h2 className="text-lg font-bold text-[#164536]">Bundle Items</h2>

          <p className="mt-1 text-sm text-[#7A8981]">
            Select the product variants included in this bundle and set the required quantity for
            each variant.
          </p>
        </div>

        <div className="mt-5">
          <BundleItemSelector
            items={items}
            onChange={setItems}
            existingVariants={initialBundle?.items
              .map((item) => (typeof item.productVariant === 'string' ? null : item.productVariant))
              .filter((variant): variant is NonNullable<typeof variant> => Boolean(variant))}
          />
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={isLoading}
          onClick={onCancel ?? (() => router.push('/bundles'))}
          className="rounded-xl border border-[#DCE5DF] bg-white px-5 py-2.5 text-sm font-semibold text-[#43564B] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isLoading || isMediaLoading || !bundleMediaFolder}
          className="rounded-xl bg-[#1F5C45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading
            ? isEditMode
              ? 'Updating...'
              : 'Creating...'
            : isMediaLoading
              ? 'Loading media...'
              : isEditMode
                ? 'Update Bundle'
                : 'Create Bundle'}{' '}
        </button>
      </div>
    </form>
  );
}
