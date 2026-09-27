'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ImageIcon, Loader2, Plus, Trash2, X } from 'lucide-react';

import SearchableSelect from '../../../../components/SearchableSelect';

import MediaPickerModal from '../../media/components/MediaPickerModal';
import type { AdminMedia, MediaFolder } from '../../media/types/media.types';

import useBannerProductOptions from '../hooks/useBannerProductOptions';
import useBannerCategoryOptions from '../hooks/useBannerCategoryOptions';
import useBannerBrandOptions from '../hooks/useBannerBrandOptions';

import { BANNER_LINK_TYPES, BANNER_PLACEMENTS } from '../types/banner.types';

import type {
  BannerImageInput,
  BannerLinkType,
  BannerPlacement,
  CreateBannerInput,
  UpdateBannerInput,
} from '../types/banner.types';

interface BannerFormCreateProps {
  mode: 'create';
  bannerMediaFolder: MediaFolder | undefined;
  isMediaFoldersLoading: boolean;
  isSubmitting?: boolean;
  onSubmit: (data: CreateBannerInput) => void;
  onCancel: () => void;
}

interface BannerFormEditProps {
  mode: 'edit';
  bannerMediaFolder: MediaFolder | undefined;
  isMediaFoldersLoading: boolean;
  isSubmitting?: boolean;
  initialData: {
    title: string;
    subtitle?: string;
    description?: string;
    desktopImage: BannerImageInput;
    mobileImage?: BannerImageInput | null;
    buttonText?: string;
    linkType?: BannerLinkType | null;
    product?: string | null;
    category?: string | null;
    brand?: string | null;
    customUrl?: string | null;
    placement: BannerPlacement;
    sortOrder: number;
    isActive: boolean;
    startAt?: string | null;
    endAt?: string | null;
  };
  onSubmit: (data: UpdateBannerInput) => void;
  onCancel: () => void;
}

type BannerFormProps = BannerFormCreateProps | BannerFormEditProps;

interface FormState {
  title: string;
  subtitle: string;
  description: string;
  buttonText: string;
  desktopImage: BannerImageInput | null;
  mobileImage: BannerImageInput | null;
  placement: BannerPlacement;
  sortOrder: string;
  isActive: boolean;
  startAt: string;
  endAt: string;
}

const createInitialState = (props: BannerFormProps): FormState => {
  if (props.mode === 'edit') {
    return {
      title: props.initialData.title,
      subtitle: props.initialData.subtitle ?? '',
      description: props.initialData.description ?? '',
      buttonText: props.initialData.buttonText ?? '',
      desktopImage: props.initialData.desktopImage,
      mobileImage: props.initialData.mobileImage ?? null,
      placement: props.initialData.placement,
      sortOrder: String(props.initialData.sortOrder ?? 0),
      isActive: props.initialData.isActive,
      startAt: props.initialData.startAt ? toDateTimeLocal(props.initialData.startAt) : '',
      endAt: props.initialData.endAt ? toDateTimeLocal(props.initialData.endAt) : '',
    };
  }

  return {
    title: '',
    subtitle: '',
    description: '',
    buttonText: '',
    desktopImage: null,
    mobileImage: null,
    placement: 'homepage_hero',
    sortOrder: '0',
    isActive: true,
    startAt: '',
    endAt: '',
  };
};

function toDateTimeLocal(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const offset = date.getTimezoneOffset();

  const localDate = new Date(date.getTime() - offset * 60 * 1000);

  return localDate.toISOString().slice(0, 16);
}

function toImageInput(media: AdminMedia): BannerImageInput {
  return {
    mediaId: media._id,
    url: media.secureUrl,
    publicId: media.publicId,
    alt: media.altText ?? '',
  };
}

function getPlacementLabel(placement: BannerPlacement): string {
  switch (placement) {
    case 'homepage_hero':
      return 'Homepage Hero';

    case 'homepage_secondary':
      return 'Homepage Secondary';

    case 'shop':
      return 'Shop';

    case 'category':
      return 'Category';

    case 'brand':
      return 'Brand';

    default:
      return placement;
  }
}

function getLinkTypeLabel(linkType: BannerLinkType): string {
  switch (linkType) {
    case 'product':
      return 'Product';

    case 'category':
      return 'Category';

    case 'brand':
      return 'Brand';

    case 'custom':
      return 'Custom URL';

    default:
      return linkType;
  }
}

export default function BannerForm(props: BannerFormProps) {
  const { bannerMediaFolder, isMediaFoldersLoading, isSubmitting = false, onCancel } = props;

  const [form, setForm] = useState<FormState>(() => createInitialState(props));

  const [mediaPicker, setMediaPicker] = useState<'desktop' | 'mobile' | null>(null);

  const [productSearch, setProductSearch] = useState('');

  const [categorySearch, setCategorySearch] = useState('');

  const [brandSearch, setBrandSearch] = useState('');

  const [linkType, setLinkType] = useState<BannerLinkType | null>(() => {
    if (props.mode === 'edit') {
      return props.initialData.linkType ?? null;
    }

    return null;
  });

  const [productId, setProductId] = useState(
    props.mode === 'edit' ? (props.initialData.product ?? '') : '',
  );

  const [categoryId, setCategoryId] = useState(
    props.mode === 'edit' ? (props.initialData.category ?? '') : '',
  );

  const [brandId, setBrandId] = useState(
    props.mode === 'edit' ? (props.initialData.brand ?? '') : '',
  );

  const [customUrl, setCustomUrl] = useState(
    props.mode === 'edit' ? (props.initialData.customUrl ?? '') : '',
  );

  const [validationError, setValidationError] = useState('');

  const {
    options: productOptions,
    isLoading: isProductLoading,
    isFetching: isProductFetching,
  } = useBannerProductOptions({
    search: productSearch,
    selectedId: productId || undefined,
  });

  const {
    options: categoryOptions,
    isLoading: isCategoryLoading,
    isFetching: isCategoryFetching,
  } = useBannerCategoryOptions({
    search: categorySearch,
    selectedId: categoryId || undefined,
  });

  const {
    options: brandOptions,
    isLoading: isBrandLoading,
    isFetching: isBrandFetching,
  } = useBannerBrandOptions({
    search: brandSearch,
    selectedId: brandId || undefined,
  });

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setValidationError('');
  };

  const handlePlacementChange = (placement: BannerPlacement) => {
    updateField('placement', placement);

    /*
     * Category is retained when:
     * - placement is category
     * - OR category is the CTA target
     */
    if (placement !== 'category' && linkType !== 'category') {
      setCategoryId('');
    }

    /*
     * Brand is retained when:
     * - placement is brand
     * - OR brand is the CTA target
     */
    if (placement !== 'brand' && linkType !== 'brand') {
      setBrandId('');
    }
  };

  const handleLinkTypeChange = (nextLinkType: BannerLinkType | null) => {
    setLinkType(nextLinkType);
    setValidationError('');

    if (nextLinkType !== 'product') {
      setProductId('');
    }

    /*
     * Category can still be required as a placement
     * reference even when CTA is not category.
     */
    if (nextLinkType !== 'category' && form.placement !== 'category') {
      setCategoryId('');
    }

    /*
     * Brand can still be required as a placement
     * reference even when CTA is not brand.
     */
    if (nextLinkType !== 'brand' && form.placement !== 'brand') {
      setBrandId('');
    }

    if (nextLinkType !== 'custom') {
      setCustomUrl('');
    }
  };

  const handleMediaConfirm = (mediaIds: string[], selectedMediaItems: AdminMedia[]) => {
    const selectedMedia = selectedMediaItems.find((media) => media._id === mediaIds[0]);

    if (!selectedMedia) {
      setMediaPicker(null);
      return;
    }

    const image = toImageInput(selectedMedia);

    if (mediaPicker === 'desktop') {
      updateField('desktopImage', image);
    }

    if (mediaPicker === 'mobile') {
      updateField('mobileImage', image);
    }

    setMediaPicker(null);
  };

  const removeMobileImage = () => {
    updateField('mobileImage', null);
  };

  const validateForm = (): boolean => {
    if (!form.title.trim()) {
      setValidationError('Banner title is required.');
      return false;
    }

    if (!form.desktopImage) {
      setValidationError('Desktop image is required.');
      return false;
    }

    /*
     * Category placement reference
     */
    if (form.placement === 'category' && !categoryId) {
      setValidationError('Please select a category for category placement.');
      return false;
    }

    /*
     * Brand placement reference
     */
    if (form.placement === 'brand' && !brandId) {
      setValidationError('Please select a brand for brand placement.');
      return false;
    }

    /*
     * CTA target validation
     */
    if (linkType === 'product' && !productId) {
      setValidationError('Please select a product.');
      return false;
    }

    if (linkType === 'category' && !categoryId) {
      setValidationError('Please select a category.');
      return false;
    }

    if (linkType === 'brand' && !brandId) {
      setValidationError('Please select a brand.');
      return false;
    }

    if (linkType === 'custom' && !customUrl.trim()) {
      setValidationError('Custom URL is required.');
      return false;
    }

    if (form.startAt && form.endAt && new Date(form.endAt) <= new Date(form.startAt)) {
      setValidationError('End date must be after start date.');
      return false;
    }

    return true;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!form.desktopImage) {
      return;
    }

    const commonData = {
      title: form.title.trim(),

      subtitle: form.subtitle.trim() || undefined,

      description: form.description.trim() || undefined,

      buttonText: form.buttonText.trim() || undefined,

      desktopImage: {
        mediaId: form.desktopImage.mediaId,
        url: form.desktopImage.url,
        publicId: form.desktopImage.publicId,
        alt: form.desktopImage.alt?.trim() || undefined,
      },

      mobileImage: form.mobileImage
        ? {
            mediaId: form.mobileImage.mediaId,
            url: form.mobileImage.url,
            publicId: form.mobileImage.publicId,
            alt: form.mobileImage.alt?.trim() || undefined,
          }
        : null,

      linkType: linkType ?? undefined,

      /*
       * CTA target
       */
      product: linkType === 'product' ? productId : undefined,

      /*
       * Category can be either:
       * 1. category placement reference
       * 2. category CTA target
       */
      category: form.placement === 'category' || linkType === 'category' ? categoryId : undefined,

      /*
       * Brand can be either:
       * 1. brand placement reference
       * 2. brand CTA target
       */
      brand: form.placement === 'brand' || linkType === 'brand' ? brandId : undefined,

      customUrl: linkType === 'custom' ? customUrl.trim() : undefined,

      placement: form.placement,

      sortOrder: Number(form.sortOrder) || 0,

      isActive: form.isActive,

      startAt: form.startAt ? new Date(form.startAt).toISOString() : undefined,

      endAt: form.endAt ? new Date(form.endAt).toISOString() : undefined,
    };

    if (props.mode === 'create') {
      props.onSubmit(commonData);
      return;
    }

    props.onSubmit(commonData);
  };

  const isMediaReady = !isMediaFoldersLoading && !!bannerMediaFolder;

  const isProductSelectorLoading = isProductLoading || isProductFetching;

  const isCategorySelectorLoading = isCategoryLoading || isCategoryFetching;

  const isBrandSelectorLoading = isBrandLoading || isBrandFetching;

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[#164536]">Basic Information</h2>

            <p className="mt-1 text-sm text-gray-500">
              Add the main content displayed on the banner.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="banner-title"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Title <span className="text-red-500">*</span>
              </label>

              <input
                id="banner-title"
                type="text"
                value={form.title}
                onChange={(event) => updateField('title', event.target.value)}
                maxLength={150}
                required
                placeholder="Enter banner title"
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
              />
            </div>

            <div>
              <label
                htmlFor="banner-subtitle"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Subtitle
              </label>

              <input
                id="banner-subtitle"
                type="text"
                value={form.subtitle}
                onChange={(event) => updateField('subtitle', event.target.value)}
                maxLength={250}
                placeholder="Enter banner subtitle"
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
              />
            </div>

            <div>
              <label
                htmlFor="banner-description"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Description
              </label>

              <textarea
                id="banner-description"
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
                maxLength={500}
                rows={4}
                placeholder="Enter banner description"
                className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
              />
            </div>

            <div>
              <label
                htmlFor="banner-button-text"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Button Text
              </label>

              <input
                id="banner-button-text"
                type="text"
                value={form.buttonText}
                onChange={(event) => updateField('buttonText', event.target.value)}
                maxLength={50}
                placeholder="e.g. Shop Now"
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
              />
            </div>
          </div>
        </section>

        {/* Media */}
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[#164536]">Banner Media</h2>

            <p className="mt-1 text-sm text-gray-500">
              Select images from the Banner media library.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Desktop */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Desktop Image <span className="text-red-500">*</span>
              </label>

              {form.desktopImage ? (
                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <div className="relative aspect-[16/7] bg-gray-100">
                    <Image
                      src={form.desktopImage.url ?? ''}
                      alt={form.desktopImage.alt ?? ''}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 p-3">
                    <span className="truncate text-xs text-gray-500">
                      {form.desktopImage.publicId}
                    </span>

                    <button
                      type="button"
                      onClick={() => updateField('desktopImage', null)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!isMediaReady}
                  onClick={() => setMediaPicker('desktop')}
                  className="flex aspect-[16/7] w-full flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 text-gray-500 transition hover:border-[#1F5C45] hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isMediaFoldersLoading ? (
                    <Loader2 className="mb-2 h-6 w-6 animate-spin" />
                  ) : (
                    <ImageIcon className="mb-2 h-7 w-7" />
                  )}

                  <span className="text-sm font-medium">Select Desktop Image</span>

                  <span className="mt-1 text-xs text-gray-400">Banner media only</span>
                </button>
              )}
            </div>

            {/* Mobile */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Mobile Image</label>

              {form.mobileImage ? (
                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <div className="relative aspect-[4/5] bg-gray-100">
                    <Image
                      src={form.mobileImage.url ?? ''}
                      alt={form.mobileImage.alt ?? ''}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 p-3">
                    <span className="truncate text-xs text-gray-500">
                      {form.mobileImage.publicId}
                    </span>

                    <button
                      type="button"
                      onClick={removeMobileImage}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!isMediaReady}
                  onClick={() => setMediaPicker('mobile')}
                  className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 text-gray-500 transition hover:border-[#1F5C45] hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus className="mb-2 h-7 w-7" />

                  <span className="text-sm font-medium">Select Mobile Image</span>

                  <span className="mt-1 text-xs text-gray-400">Optional</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* CTA / Navigation */}
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[#164536]">CTA & Navigation</h2>

            <p className="mt-1 text-sm text-gray-500">
              Choose where customers should go when they click the banner.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="banner-link-type"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Link Type
              </label>

              <select
                id="banner-link-type"
                value={linkType ?? ''}
                onChange={(event) => {
                  const value = event.target.value as BannerLinkType | '';

                  handleLinkTypeChange(value || null);
                }}
                disabled={isSubmitting}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500"
              >
                <option value="">No Link</option>

                {BANNER_LINK_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {getLinkTypeLabel(type)}
                  </option>
                ))}
              </select>
            </div>

            {/* Product CTA */}
            {linkType === 'product' && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Product <span className="text-red-500">*</span>
                </label>

                <SearchableSelect
                  value={productId}
                  options={productOptions}
                  onChange={(value) => {
                    setProductId(value);
                    setValidationError('');
                  }}
                  onSearch={setProductSearch}
                  placeholder="Select product"
                  searchPlaceholder="Search products..."
                  emptyText="No active products found"
                  loading={isProductSelectorLoading}
                  disabled={isSubmitting}
                />
              </div>
            )}

            {/* Category reference / CTA */}
            {(form.placement === 'category' || linkType === 'category') && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Category <span className="text-red-500">*</span>
                </label>

                <SearchableSelect
                  value={categoryId}
                  options={categoryOptions}
                  onChange={(value) => {
                    setCategoryId(value);
                    setValidationError('');
                  }}
                  onSearch={setCategorySearch}
                  placeholder="Select category"
                  searchPlaceholder="Search categories..."
                  emptyText="No active categories found"
                  loading={isCategorySelectorLoading}
                  disabled={isSubmitting}
                />

                {form.placement === 'category' && (
                  <p className="mt-1.5 text-xs text-gray-500">
                    This category determines where the banner will appear.
                  </p>
                )}
              </div>
            )}

            {/* Brand reference / CTA */}
            {(form.placement === 'brand' || linkType === 'brand') && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Brand <span className="text-red-500">*</span>
                </label>

                <SearchableSelect
                  value={brandId}
                  options={brandOptions}
                  onChange={(value) => {
                    setBrandId(value);
                    setValidationError('');
                  }}
                  onSearch={setBrandSearch}
                  placeholder="Select brand"
                  searchPlaceholder="Search brands..."
                  emptyText="No active brands found"
                  loading={isBrandSelectorLoading}
                  disabled={isSubmitting}
                />

                {form.placement === 'brand' && (
                  <p className="mt-1.5 text-xs text-gray-500">
                    This brand determines where the banner will appear.
                  </p>
                )}
              </div>
            )}

            {/* Custom URL */}
            {linkType === 'custom' && (
              <div>
                <label
                  htmlFor="banner-custom-url"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Custom URL <span className="text-red-500">*</span>
                </label>

                <input
                  id="banner-custom-url"
                  type="url"
                  value={customUrl}
                  onChange={(event) => {
                    setCustomUrl(event.target.value);
                    setValidationError('');
                  }}
                  maxLength={500}
                  placeholder="https://example.com/..."
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500"
                />
              </div>
            )}
          </div>
        </section>

        {/* Placement & Display */}
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[#164536]">Placement & Display</h2>

            <p className="mt-1 text-sm text-gray-500">Choose where this banner should appear.</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="banner-placement"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Placement
              </label>

              <select
                id="banner-placement"
                value={form.placement}
                onChange={(event) => handlePlacementChange(event.target.value as BannerPlacement)}
                disabled={isSubmitting}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500"
              >
                {BANNER_PLACEMENTS.map((placement) => (
                  <option key={placement} value={placement}>
                    {getPlacementLabel(placement)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="banner-sort-order"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Sort Order
              </label>

              <input
                id="banner-sort-order"
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(event) => updateField('sortOrder', event.target.value)}
                disabled={isSubmitting}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => updateField('isActive', event.target.checked)}
              disabled={isSubmitting}
              className="h-4 w-4 rounded border-gray-300 text-[#1F5C45] focus:ring-[#1F5C45]"
            />

            <span>
              <span className="block text-sm font-medium text-gray-700">Active</span>

              <span className="block text-xs text-gray-500">
                Make this banner available for display.
              </span>
            </span>
          </label>
        </section>

        {/* Schedule */}
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[#164536]">Schedule</h2>

            <p className="mt-1 text-sm text-gray-500">
              Optionally control when the banner is displayed.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="banner-start-at"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Start At
              </label>

              <input
                id="banner-start-at"
                type="datetime-local"
                value={form.startAt}
                onChange={(event) => updateField('startAt', event.target.value)}
                disabled={isSubmitting}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>

            <div>
              <label
                htmlFor="banner-end-at"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                End At
              </label>

              <input
                id="banner-end-at"
                type="datetime-local"
                value={form.endAt}
                onChange={(event) => updateField('endAt', event.target.value)}
                disabled={isSubmitting}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>
        </section>

        {/* Validation */}
        {validationError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {validationError}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              isSubmitting || isMediaFoldersLoading || !bannerMediaFolder || !form.desktopImage
            }
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#1F5C45] px-5 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}

            {props.mode === 'create' ? 'Create Banner' : 'Save Changes'}
          </button>
        </div>
      </form>

      {bannerMediaFolder && (
        <MediaPickerModal
          open={mediaPicker !== null}
          selectedMediaIds={
            mediaPicker === 'desktop'
              ? form.desktopImage
                ? [form.desktopImage.mediaId]
                : []
              : form.mobileImage
                ? [form.mobileImage.mediaId]
                : []
          }
          mediaFolder={bannerMediaFolder}
          singleSelect
          title={
            mediaPicker === 'desktop' ? 'Select Desktop Banner Image' : 'Select Mobile Banner Image'
          }
          description="Select an image from the Banner media folder."
          confirmLabel="Use Image"
          onClose={() => setMediaPicker(null)}
          onConfirm={handleMediaConfirm}
        />
      )}
    </>
  );
}
