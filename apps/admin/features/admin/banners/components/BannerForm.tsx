'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ImageIcon, Loader2, Plus, Trash2, X } from 'lucide-react';

import SearchableSelect from '../../../../components/SearchableSelect';
import MediaPickerModal from '../../media/components/MediaPickerModal';

import type { AdminMedia, MediaFolder } from '../../media/types/media.types';

import { useGetAdminBundlesQuery } from '../../bundles/api/bundle.api';

import useBannerBrandOptions from '../hooks/useBannerBrandOptions';
import useBannerCategoryOptions from '../hooks/useBannerCategoryOptions';
import useBannerProductOptions from '../hooks/useBannerProductOptions';

import {
  BANNER_LINK_TYPES,
  BANNER_PLACEMENTS,
  type BannerImageInput,
  type BannerLinkType,
  type BannerPlacement,
  type CreateBannerInput,
} from '../types/banner.types';

interface BannerEntityReference {
  _id: string;
  name: string;
  slug: string;
}

type BannerEntityValue = string | BannerEntityReference | null;

interface BannerFormProps {
  mode?: 'create' | 'edit';

  initialData?: {
    _id?: string;

    title?: string;
    subtitle?: string;
    description?: string;

    desktopImage?: BannerImageInput | null;
    mobileImage?: BannerImageInput | null;

    buttonText?: string;

    linkType?: BannerLinkType | null;

    product?: BannerEntityValue;

    products?: BannerEntityReference[];

    bundle?: BannerEntityValue;

    bundles?: BannerEntityReference[];

    category?: BannerEntityValue;

    categories?: BannerEntityReference[];

    brand?: BannerEntityValue;

    brands?: BannerEntityReference[];

    customUrl?: string | null;

    placement?: BannerPlacement;

    sortOrder?: number;

    isActive?: boolean;

    startAt?: string | null;
    endAt?: string | null;
  };

  productOptions?: Array<{
    value: string;
    label: string;
  }>;

  categoryOptions?: Array<{
    value: string;
    label: string;
  }>;

  brandOptions?: Array<{
    value: string;
    label: string;
  }>;

  productLabels?: Record<string, string>;
  bundleLabels?: Record<string, string>;
  categoryLabels?: Record<string, string>;
  brandLabels?: Record<string, string>;

  onSubmit: (data: CreateBannerInput) => void | Promise<void>;

  onCancel: () => void;

  isSubmitting?: boolean;

  bannerMediaFolder?: MediaFolder;

  isMediaFoldersLoading?: boolean;
}

interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectListProps {
  options: MultiSelectOption[];
  selectedIds: string[];
  selectedLabels?: Record<string, string>;
  onChange: (ids: string[]) => void;
  search: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
  isLoading: boolean;
  itemLabel: string;
}

/* ================================================================
 * HELPERS
 * ================================================================ */

const toIsoDateTime = (value: string): string | undefined => {
  if (!value) {
    return undefined;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return date.toISOString();
};

const toDateTimeLocal = (value?: string | null): string => {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const getEntityId = (value: BannerEntityValue | undefined): string => {
  if (!value) {
    return '';
  }

  return typeof value === 'string' ? value : value._id;
};

const getEntityIds = (values?: BannerEntityReference[]): string[] => {
  if (!values?.length) {
    return [];
  }

  return values.map((item) => item._id);
};

const entityToOption = (entity?: BannerEntityValue): MultiSelectOption | null => {
  if (!entity || typeof entity === 'string') {
    return null;
  }

  return {
    value: entity._id,
    label: entity.name,
  };
};

const entitiesToOptions = (entities?: BannerEntityReference[]): MultiSelectOption[] => {
  if (!entities?.length) {
    return [];
  }

  return entities.map((entity) => ({
    value: entity._id,
    label: entity.name,
  }));
};

const mergeOptions = (
  options: MultiSelectOption[],
  additionalOptions: MultiSelectOption[],
): MultiSelectOption[] => {
  const optionMap = new Map<string, MultiSelectOption>();

  for (const option of additionalOptions) {
    optionMap.set(option.value, option);
  }

  for (const option of options) {
    optionMap.set(option.value, option);
  }

  return Array.from(optionMap.values());
};

/*
 * ================================================================
 * PLACEMENT-SPECIFIC LINK TYPES
 * ================================================================
 */

const getAvailableLinkTypes = (placement: BannerPlacement): BannerLinkType[] => {
  if (placement === 'category') {
    return BANNER_LINK_TYPES.filter((type) => type !== 'category' && type !== 'categories');
  }

  if (placement === 'brand') {
    return BANNER_LINK_TYPES.filter((type) => type !== 'brand' && type !== 'brands');
  }

  return [...BANNER_LINK_TYPES];
};

const isLinkTypeAllowedForPlacement = (
  placement: BannerPlacement,
  linkType: BannerLinkType | '',
): boolean => {
  if (!linkType) {
    return true;
  }

  return getAvailableLinkTypes(placement).includes(linkType);
};

/* ================================================================
 * INITIAL FORM STATE
 * ================================================================ */

const getInitialPlacement = (initialData?: BannerFormProps['initialData']): BannerPlacement => {
  return initialData?.placement ?? 'homepage_hero';
};

const getInitialLinkType = (initialData?: BannerFormProps['initialData']): BannerLinkType | '' => {
  const placement = getInitialPlacement(initialData);

  const linkType = initialData?.linkType;

  if (!linkType) {
    return '';
  }

  return isLinkTypeAllowedForPlacement(placement, linkType) ? linkType : '';
};

/* ================================================================
 * MULTI SELECT
 * ================================================================ */

function MultiSelectList({
  options,
  selectedIds,
  selectedLabels = {},
  onChange,
  search,
  onSearchChange,
  placeholder,
  isLoading,
  itemLabel,
}: MultiSelectListProps) {
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const selectedOptions = selectedIds.map((id) => {
    const option = options.find((item) => item.value === id);

    return {
      value: id,
      label: option?.label ?? selectedLabels[id] ?? id,
    };
  });

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const toggleOption = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      onChange([...selectedIds, id]);
    }

    setIsOpen(false);
    onSearchChange('');
  };

  const removeSelected = (id: string) => {
    onChange(selectedIds.filter((selectedId) => selectedId !== id));
  };

  return (
    <div ref={containerRef} className="space-y-3">
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-left text-sm text-gray-700 shadow-sm transition hover:border-gray-400 focus:border-[#1F5C45] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/10"
        >
          <span className={selectedIds.length > 0 ? 'text-gray-900' : 'text-gray-400'}>
            {selectedIds.length === 0
              ? placeholder
              : `${selectedIds.length} ${itemLabel}${selectedIds.length > 1 ? 's' : ''} selected`}
          </span>

          <svg
            className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 01-1.08 1.04l-4.25-4.51a.75.75 0 01-1.08-1.06l.02-.02z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl">
            <div className="border-b border-gray-100 p-2">
              <input
                type="text"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={`Search ${itemLabel.toLowerCase()}...`}
                autoFocus
                className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
              />
            </div>

            <div className="max-h-56 overflow-y-auto p-1">
              {isLoading ? (
                <div className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-gray-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading...
                </div>
              ) : filteredOptions.length === 0 ? (
                <div className="px-3 py-6 text-center text-sm text-gray-500">
                  No {itemLabel.toLowerCase()} found.
                </div>
              ) : (
                filteredOptions.map((option) => {
                  const isSelected = selectedIds.includes(option.value);

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => toggleOption(option.value)}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition ${
                        isSelected
                          ? 'bg-[#E8F1EC] text-[#1F5C45]'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="truncate">{option.label}</span>

                      {isSelected && (
                        <span className="ml-3 shrink-0 text-xs font-semibold text-[#1F5C45]">
                          Selected
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {selectedOptions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedOptions.map((option) => (
            <span
              key={option.value}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F1EC] px-3 py-1.5 text-xs font-medium text-[#1F5C45]"
            >
              <span className="max-w-[220px] truncate">{option.label}</span>

              <button
                type="button"
                onClick={() => removeSelected(option.value)}
                className="rounded-full p-0.5 hover:bg-[#1F5C45]/10"
                aria-label={`Remove ${option.label}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================================================================
 * BANNER FORM
 * ================================================================ */

export default function BannerForm({
  mode = 'create',
  initialData,
  productOptions = [],
  categoryOptions = [],
  brandOptions = [],
  productLabels = {},
  bundleLabels = {},
  categoryLabels = {},
  brandLabels = {},
  onSubmit,
  onCancel,
  isSubmitting = false,
  bannerMediaFolder,
  isMediaFoldersLoading = false,
}: BannerFormProps) {
  const isEditMode = mode === 'edit' || Boolean(initialData?._id);

  /* ================================================================
   * FORM STATE
   * ================================================================ */

  const [form, setForm] = useState(() => {
    const placement = getInitialPlacement(initialData);

    return {
      title: initialData?.title ?? '',
      subtitle: initialData?.subtitle ?? '',
      description: initialData?.description ?? '',
      buttonText: initialData?.buttonText ?? '',
      placement,
      sortOrder: initialData?.sortOrder ?? 0,
      isActive: initialData?.isActive ?? true,
      startAt: toDateTimeLocal(initialData?.startAt),
      endAt: toDateTimeLocal(initialData?.endAt),
    };
  });

  const [desktopImage, setDesktopImage] = useState<BannerImageInput | null>(
    () => initialData?.desktopImage ?? null,
  );

  const [mobileImage, setMobileImage] = useState<BannerImageInput | null>(
    () => initialData?.mobileImage ?? null,
  );

  const [linkType, setLinkType] = useState<BannerLinkType | ''>(() =>
    getInitialLinkType(initialData),
  );

  const [productId, setProductId] = useState(() => getEntityId(initialData?.product));

  const [productIds, setProductIds] = useState<string[]>(() => getEntityIds(initialData?.products));

  const [bundleId, setBundleId] = useState(() => getEntityId(initialData?.bundle));

  const [bundleIds, setBundleIds] = useState<string[]>(() => getEntityIds(initialData?.bundles));

  const [categoryId, setCategoryId] = useState(() => getEntityId(initialData?.category));

  const [categoryIds, setCategoryIds] = useState<string[]>(() =>
    getEntityIds(initialData?.categories),
  );

  const [brandId, setBrandId] = useState(() => getEntityId(initialData?.brand));

  const [brandIds, setBrandIds] = useState<string[]>(() => getEntityIds(initialData?.brands));

  const [customUrl, setCustomUrl] = useState(() => initialData?.customUrl ?? '');

  const [productSearch, setProductSearch] = useState('');

  const [bundleSearch, setBundleSearch] = useState('');

  const [categorySearch, setCategorySearch] = useState('');

  const [brandSearch, setBrandSearch] = useState('');

  const [mediaPicker, setMediaPicker] = useState<'desktop' | 'mobile' | null>(null);

  const [error, setError] = useState('');

  const hydratedBannerIdRef = useRef<string | null>(null);

  /* ================================================================
   * EDIT MODE HYDRATION
   * ================================================================ */

  useEffect(() => {
    if (!initialData?._id) {
      return;
    }

    if (hydratedBannerIdRef.current === initialData._id) {
      return;
    }

    hydratedBannerIdRef.current = initialData._id;

    const placement = getInitialPlacement(initialData);

    setForm({
      title: initialData.title ?? '',
      subtitle: initialData.subtitle ?? '',
      description: initialData.description ?? '',
      buttonText: initialData.buttonText ?? '',
      placement,
      sortOrder: initialData.sortOrder ?? 0,
      isActive: initialData.isActive ?? true,
      startAt: toDateTimeLocal(initialData.startAt),
      endAt: toDateTimeLocal(initialData.endAt),
    });

    setDesktopImage(initialData.desktopImage ?? null);
    setMobileImage(initialData.mobileImage ?? null);

    setLinkType(getInitialLinkType(initialData));

    setProductId(getEntityId(initialData.product));
    setProductIds(getEntityIds(initialData.products));

    setBundleId(getEntityId(initialData.bundle));
    setBundleIds(getEntityIds(initialData.bundles));

    setCategoryId(getEntityId(initialData.category));
    setCategoryIds(getEntityIds(initialData.categories));

    setBrandId(getEntityId(initialData.brand));
    setBrandIds(getEntityIds(initialData.brands));

    setCustomUrl(initialData.customUrl ?? '');

    setProductSearch('');
    setBundleSearch('');
    setCategorySearch('');
    setBrandSearch('');

    setError('');
  }, [initialData]);

  /* ================================================================
   * DYNAMIC PRODUCT OPTIONS
   * ================================================================ */

  const { options: hookProductOptions = [], isLoading: isProductLoading } = useBannerProductOptions(
    {
      search: productSearch,
      selectedId: productId || undefined,
      selectedIds: productIds,
    },
  );

  /* ================================================================
   * DYNAMIC BUNDLE OPTIONS
   * ================================================================ */

  const {
    data: bundleResponse,
    isLoading: isBundleLoading,
    isFetching: isBundleFetching,
  } = useGetAdminBundlesQuery({
    page: 1,
    limit: 20,
    status: 'active',
    ...(bundleSearch.trim() ? { search: bundleSearch.trim() } : {}),
  });

  const hookBundleOptions: MultiSelectOption[] =
    bundleResponse?.data.bundles.map((bundle) => ({
      value: bundle._id,
      label: bundle.name,
    })) ?? [];

  /* ================================================================
   * DYNAMIC CATEGORY OPTIONS
   * ================================================================ */

  const { options: hookCategoryOptions = [], isLoading: isCategoryLoading } =
    useBannerCategoryOptions({
      search: categorySearch,
      selectedId: categoryId || undefined,
      selectedIds: categoryIds,
    });

  /* ================================================================
   * DYNAMIC BRAND OPTIONS
   * ================================================================ */

  const { options: hookBrandOptions = [], isLoading: isBrandLoading } = useBannerBrandOptions({
    search: brandSearch,
    selectedId: brandId || undefined,
    selectedIds: brandIds,
  });

  const baseProductOptions = productOptions.length > 0 ? productOptions : hookProductOptions;

  const baseCategoryOptions = categoryOptions.length > 0 ? categoryOptions : hookCategoryOptions;

  const baseBrandOptions = brandOptions.length > 0 ? brandOptions : hookBrandOptions;

  /*
   * Existing edit selections must remain visible.
   */

  const resolvedProductOptions = mergeOptions(
    baseProductOptions,
    [entityToOption(initialData?.product), ...entitiesToOptions(initialData?.products)].filter(
      Boolean,
    ) as MultiSelectOption[],
  );

  const resolvedBundleOptions = mergeOptions(
    hookBundleOptions,
    [entityToOption(initialData?.bundle), ...entitiesToOptions(initialData?.bundles)].filter(
      Boolean,
    ) as MultiSelectOption[],
  );

  const resolvedCategoryOptions = mergeOptions(
    baseCategoryOptions,
    [entityToOption(initialData?.category), ...entitiesToOptions(initialData?.categories)].filter(
      Boolean,
    ) as MultiSelectOption[],
  );

  const resolvedBrandOptions = mergeOptions(
    baseBrandOptions,
    [entityToOption(initialData?.brand), ...entitiesToOptions(initialData?.brands)].filter(
      Boolean,
    ) as MultiSelectOption[],
  );

  /* ================================================================
   * PLACEMENT / LINK LOGIC
   * ================================================================ */

  const availableLinkTypes = getAvailableLinkTypes(form.placement);

  const shouldShowCategoryPlacementSelector = form.placement === 'category';

  const shouldShowBrandPlacementSelector = form.placement === 'brand';

  const shouldShowSingleProductSelector = linkType === 'product';

  const shouldShowMultiProductSelector = linkType === 'products';

  const shouldShowSingleBundleSelector = linkType === 'bundle';

  const shouldShowMultiBundleSelector = linkType === 'bundles';

  const shouldShowSingleCategorySelector = linkType === 'category';

  const shouldShowMultiCategorySelector = linkType === 'categories';

  const shouldShowSingleBrandSelector = linkType === 'brand';

  const shouldShowMultiBrandSelector = linkType === 'brands';

  /*
   * Media folder loading must not disable the entire form.
   * The media picker itself checks whether the folder exists.
   */
  const isFormDisabled = isSubmitting;

  /* ================================================================
   * IMAGE PAYLOAD
   * ================================================================ */

  const getImagePayload = (image: BannerImageInput | null): BannerImageInput | undefined => {
    if (!image?.mediaId) {
      return undefined;
    }

    return {
      mediaId: image.mediaId,
      url: image.url,
      publicId: image.publicId,
      alt: image.alt,
    };
  };

  /* ================================================================
   * LINK TYPE
   * ================================================================ */

  const handleLinkTypeChange = (nextLinkType: BannerLinkType | '') => {
    if (nextLinkType && !availableLinkTypes.includes(nextLinkType)) {
      setError('This link type is not available for the selected placement.');

      return;
    }

    setLinkType(nextLinkType);

    /*
     * Product target.
     */
    if (nextLinkType === 'product') {
      setProductIds([]);
    } else if (nextLinkType === 'products') {
      setProductId('');
    } else {
      setProductId('');
      setProductIds([]);
    }

    /*
     * Bundle target.
     */
    if (nextLinkType === 'bundle') {
      setBundleIds([]);
    } else if (nextLinkType === 'bundles') {
      setBundleId('');
    } else {
      setBundleId('');
      setBundleIds([]);
    }

    /*
     * Category target.
     *
     * Never destroy placement category.
     */
    if (nextLinkType === 'category') {
      setCategoryIds([]);
    } else if (nextLinkType === 'categories') {
      setCategoryId('');
    } else if (form.placement !== 'category') {
      setCategoryId('');
      setCategoryIds([]);
    }

    /*
     * Brand target.
     *
     * Never destroy placement brand.
     */
    if (nextLinkType === 'brand') {
      setBrandIds([]);
    } else if (nextLinkType === 'brands') {
      setBrandId('');
    } else if (form.placement !== 'brand') {
      setBrandId('');
      setBrandIds([]);
    }

    if (nextLinkType !== 'custom') {
      setCustomUrl('');
    }

    setProductSearch('');
    setBundleSearch('');
    setCategorySearch('');
    setBrandSearch('');
    setError('');
  };

  /* ================================================================
   * PLACEMENT
   * ================================================================ */

  const handlePlacementChange = (nextPlacement: BannerPlacement) => {
    const nextAvailableLinkTypes = getAvailableLinkTypes(nextPlacement);

    const currentLinkType = linkType;

    const linkTypeStillAllowed =
      !currentLinkType || nextAvailableLinkTypes.includes(currentLinkType);

    if (!linkTypeStillAllowed) {
      setLinkType('');

      setProductId('');
      setProductIds([]);

      setBundleId('');
      setBundleIds([]);

      setCategoryId('');
      setCategoryIds([]);

      setBrandId('');
      setBrandIds([]);

      setCustomUrl('');
    }

    /*
     * Category placement.
     */
    if (nextPlacement === 'category') {
      setCategoryIds([]);
    } else if (currentLinkType !== 'category' && currentLinkType !== 'categories') {
      setCategoryId('');
      setCategoryIds([]);
    }

    /*
     * Brand placement.
     */
    if (nextPlacement === 'brand') {
      setBrandIds([]);
    } else if (currentLinkType !== 'brand' && currentLinkType !== 'brands') {
      setBrandId('');
      setBrandIds([]);
    }

    setProductSearch('');
    setBundleSearch('');
    setCategorySearch('');
    setBrandSearch('');

    setForm((previous) => ({
      ...previous,
      placement: nextPlacement,
    }));

    setError('');
  };

  /* ================================================================
   * MEDIA
   * ================================================================ */

  const handleMediaSelect = (media: AdminMedia) => {
    const image: BannerImageInput = {
      mediaId: media._id,
      url: media.secureUrl,
      publicId: media.publicId,
      alt: media.altText ?? '',
    };

    if (mediaPicker === 'desktop') {
      setDesktopImage(image);
    }

    if (mediaPicker === 'mobile') {
      setMobileImage(image);
    }

    setMediaPicker(null);
  };

  const openMediaPicker = (type: 'desktop' | 'mobile') => {
    if (isFormDisabled) {
      return;
    }

    if (!bannerMediaFolder?.id) {
      setError('Banners media folder is not available. Please try again.');

      return;
    }

    setError('');
    setMediaPicker(type);
  };

  /* ================================================================
   * VALIDATION
   * ================================================================ */

  const validateForm = () => {
    if (!form.title.trim()) {
      return 'Banner title is required.';
    }

    if (!desktopImage?.mediaId) {
      return 'Desktop image is required.';
    }

    if (form.placement === 'category' && !categoryId) {
      return 'Please select the category where this banner will be displayed.';
    }

    if (form.placement === 'brand' && !brandId) {
      return 'Please select the brand where this banner will be displayed.';
    }

    if (linkType && !availableLinkTypes.includes(linkType)) {
      return 'The selected link type is not valid for this placement.';
    }

    if (linkType === 'product' && !productId) {
      return 'Please select the product this banner should open.';
    }

    if (linkType === 'products' && productIds.length === 0) {
      return 'Please select at least one product for this banner.';
    }

    if (linkType === 'bundle' && !bundleId) {
      return 'Please select the bundle this banner should open.';
    }

    if (linkType === 'bundles' && bundleIds.length === 0) {
      return 'Please select at least one bundle for this banner.';
    }

    if (linkType === 'category' && !categoryId) {
      return 'Please select the category this banner should open.';
    }

    if (linkType === 'categories' && categoryIds.length === 0) {
      return 'Please select at least one category for this banner.';
    }

    if (linkType === 'brand' && !brandId) {
      return 'Please select the brand this banner should open.';
    }

    if (linkType === 'brands' && brandIds.length === 0) {
      return 'Please select at least one brand for this banner.';
    }

    if (linkType === 'custom' && !customUrl.trim()) {
      return 'Please enter the custom URL where this banner should redirect customers.';
    }

    if (form.startAt && form.endAt) {
      const startAt = new Date(form.startAt);
      const endAt = new Date(form.endAt);

      if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
        return 'Please enter valid start and end dates.';
      }

      if (endAt <= startAt) {
        return 'End date must be after start date.';
      }
    }

    return '';
  };

  /* ================================================================
   * SUBMIT
   * ================================================================ */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isFormDisabled) {
      return;
    }

    setError('');

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const startAt = toIsoDateTime(form.startAt);

    const endAt = toIsoDateTime(form.endAt);

    const payload: CreateBannerInput = {
      title: form.title.trim(),

      subtitle: form.subtitle.trim() || undefined,

      description: form.description.trim() || undefined,

      desktopImage: getImagePayload(desktopImage)!,

      mobileImage: getImagePayload(mobileImage) ?? null,

      buttonText: form.buttonText.trim() || undefined,

      linkType: linkType || undefined,

      product: linkType === 'product' ? productId || undefined : undefined,

      products: linkType === 'products' ? productIds : undefined,

      bundle: linkType === 'bundle' ? bundleId || undefined : undefined,

      bundles: linkType === 'bundles' ? bundleIds : undefined,

      category:
        form.placement === 'category'
          ? categoryId || undefined
          : linkType === 'category'
            ? categoryId || undefined
            : undefined,

      categories: linkType === 'categories' ? categoryIds : undefined,

      brand:
        form.placement === 'brand'
          ? brandId || undefined
          : linkType === 'brand'
            ? brandId || undefined
            : undefined,

      brands: linkType === 'brands' ? brandIds : undefined,

      customUrl: linkType === 'custom' ? customUrl.trim() || undefined : undefined,

      placement: form.placement,

      sortOrder: Number(form.sortOrder) || 0,

      isActive: form.isActive,

      startAt,

      endAt,
    };

    await onSubmit(payload);
  };

  /* ================================================================
   * RENDER
   * ================================================================ */

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* HEADER */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              {isEditMode ? 'Edit Banner' : 'Create Banner'}
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              {isEditMode
                ? 'Update your banner information and settings.'
                : 'Create a new promotional banner for your storefront.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:border-gray-400 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Banners
          </button>
        </div>

        {/* ERROR */}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* BASIC INFORMATION */}

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-gray-900">Basic Information</h2>

            <p className="mt-1 text-sm text-gray-500">Configure the main banner content.</p>
          </div>

          <div className="space-y-5">
            {/* Title */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Title</label>

              <input
                type="text"
                value={form.title}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    title: event.target.value,
                  }))
                }
                placeholder="Enter banner title"
                disabled={isFormDisabled}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
              />
            </div>

            {/* Subtitle */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Subtitle</label>

              <input
                type="text"
                value={form.subtitle}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    subtitle: event.target.value,
                  }))
                }
                placeholder="Enter subtitle"
                disabled={isFormDisabled}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
              />
            </div>

            {/* Description */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Description</label>

              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    description: event.target.value,
                  }))
                }
                placeholder="Enter banner description"
                rows={4}
                disabled={isFormDisabled}
                className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
              />
            </div>

            {/* Button */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Button Text</label>

              <input
                type="text"
                value={form.buttonText}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    buttonText: event.target.value,
                  }))
                }
                placeholder="Shop Now"
                disabled={isFormDisabled}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
              />
            </div>
          </div>
        </section>

        {/* IMAGES */}

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-gray-900">Banner Images</h2>

            <p className="mt-1 text-sm text-gray-500">
              Upload separate desktop and mobile images for responsive presentation.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-[minmax(0,1.8fr)_minmax(220px,0.9fr)]">
            {/* Desktop */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Desktop Image
                <span className="ml-1 text-red-500">*</span>
              </label>

              <div className="relative aspect-[16/7] w-full overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50">
                {desktopImage?.url ? (
                  <>
                    <Image
                      src={desktopImage.url}
                      alt={desktopImage.alt || 'Desktop banner'}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 70vw"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/55 p-3">
                      <span className="truncate text-xs text-white">
                        {desktopImage.publicId || desktopImage.mediaId}
                      </span>

                      <button
                        type="button"
                        onClick={() => setDesktopImage(null)}
                        disabled={isFormDisabled}
                        className="rounded-md bg-red-500 p-2 text-white transition hover:bg-red-600 disabled:opacity-50"
                        aria-label="Remove desktop image"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => openMediaPicker('desktop')}
                    disabled={isFormDisabled || !bannerMediaFolder}
                    className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ImageIcon className="h-8 w-8" />

                    <span className="text-sm font-medium">
                      {isMediaFoldersLoading
                        ? 'Loading media...'
                        : !bannerMediaFolder
                          ? 'Banners folder unavailable'
                          : 'Select Desktop Image'}
                    </span>

                    <span className="text-xs text-gray-400">
                      Recommended: 1920 × 840 px · 16:7 ratio
                    </span>
                  </button>
                )}
              </div>

              {desktopImage?.url && (
                <button
                  type="button"
                  onClick={() => openMediaPicker('desktop')}
                  disabled={isFormDisabled || !bannerMediaFolder}
                  className="mt-2 text-sm font-medium text-[#1F5C45] hover:underline disabled:opacity-50"
                >
                  Change desktop image
                </button>
              )}
            </div>

            {/* Mobile */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Mobile Image</label>

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50">
                {mobileImage?.url ? (
                  <>
                    <Image
                      src={mobileImage.url}
                      alt={mobileImage.alt || 'Mobile banner'}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 30vw"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/55 p-3">
                      <span className="truncate text-xs text-white">
                        {mobileImage.publicId || mobileImage.mediaId}
                      </span>

                      <button
                        type="button"
                        onClick={() => setMobileImage(null)}
                        disabled={isFormDisabled}
                        className="rounded-md bg-red-500 p-2 text-white transition hover:bg-red-600 disabled:opacity-50"
                        aria-label="Remove mobile image"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => openMediaPicker('mobile')}
                    disabled={isFormDisabled || !bannerMediaFolder}
                    className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ImageIcon className="h-8 w-8" />

                    <span className="text-sm font-medium">
                      {isMediaFoldersLoading
                        ? 'Loading media...'
                        : !bannerMediaFolder
                          ? 'Banners folder unavailable'
                          : 'Select Mobile Image'}
                    </span>

                    <span className="text-xs text-gray-400">
                      Recommended: 800 × 1000 px · 4:5 ratio
                    </span>
                  </button>
                )}
              </div>

              {mobileImage?.url && (
                <button
                  type="button"
                  onClick={() => openMediaPicker('mobile')}
                  disabled={isFormDisabled || !bannerMediaFolder}
                  className="mt-2 text-sm font-medium text-[#1F5C45] hover:underline disabled:opacity-50"
                >
                  Change mobile image
                </button>
              )}
            </div>
          </div>
        </section>

        {/* PLACEMENT & LINK */}

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-gray-900">Placement & Link</h2>

            <p className="mt-1 text-sm text-gray-500">
              First choose the placement. Available link types will then be limited to valid
              destinations for that placement.
            </p>
          </div>

          <div className="space-y-5">
            {/* Placement */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Placement</label>

              <select
                value={form.placement}
                onChange={(event) => handlePlacementChange(event.target.value as BannerPlacement)}
                disabled={isFormDisabled}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
              >
                {BANNER_PLACEMENTS.map((placement) => (
                  <option key={placement} value={placement}>
                    {placement.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>

            {/* Placement Category */}

            {shouldShowCategoryPlacementSelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Placement Category
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <SearchableSelect
                  value={categoryId}
                  onChange={setCategoryId}
                  options={resolvedCategoryOptions}
                  placeholder="Search category..."
                  loading={isCategoryLoading}
                />

                <p className="mt-1.5 text-xs text-gray-500">
                  This determines which category page will display this banner.
                </p>
              </div>
            )}

            {/* Placement Brand */}

            {shouldShowBrandPlacementSelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Placement Brand
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <SearchableSelect
                  value={brandId}
                  onChange={setBrandId}
                  options={resolvedBrandOptions}
                  placeholder="Search brand..."
                  loading={isBrandLoading}
                />

                <p className="mt-1.5 text-xs text-gray-500">
                  This determines which brand page will display this banner.
                </p>
              </div>
            )}

            {/* Link Type */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Link Type</label>

              <select
                value={linkType}
                onChange={(event) =>
                  handleLinkTypeChange(event.target.value as BannerLinkType | '')
                }
                disabled={isFormDisabled}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
              >
                <option value="">Select link type</option>

                {availableLinkTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase())}
                  </option>
                ))}
              </select>

              {form.placement === 'category' || form.placement === 'brand' ? (
                <p className="mt-1.5 text-xs text-gray-500">
                  {form.placement === 'category'
                    ? 'The placement category is already fixed above, so Category and Categories are not available as link types.'
                    : 'The placement brand is already fixed above, so Brand and Brands are not available as link types.'}
                </p>
              ) : null}
            </div>

            {!linkType && (
              <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500">
                Select a link type to configure the banner destination.
              </div>
            )}

            {/* Product */}

            {shouldShowSingleProductSelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Product</label>

                <SearchableSelect
                  value={productId}
                  onChange={setProductId}
                  options={resolvedProductOptions}
                  placeholder="Search product..."
                  loading={isProductLoading}
                />
              </div>
            )}

            {/* Products */}

            {shouldShowMultiProductSelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Products</label>

                <MultiSelectList
                  options={resolvedProductOptions}
                  selectedIds={productIds}
                  selectedLabels={productLabels}
                  onChange={setProductIds}
                  search={productSearch}
                  onSearchChange={setProductSearch}
                  placeholder="Select products..."
                  isLoading={isProductLoading}
                  itemLabel="product"
                />
              </div>
            )}

            {(linkType === 'bundle' || linkType === 'bundles') && (
              <div className="rounded-lg border border-[#1F5C45]/15 bg-[#E8F1EC] px-4 py-3">
                <p className="text-sm font-medium text-[#1F5C45]">Bundle campaign</p>

                <p className="mt-1 text-xs leading-5 text-gray-600">
                  A bundle must already exist in the Bundles section. Select the existing bundle
                  here instead of selecting its individual products.
                </p>
              </div>
            )}
            {/* Bundle */}

            {shouldShowSingleBundleSelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Bundle</label>

                <SearchableSelect
                  value={bundleId}
                  onChange={setBundleId}
                  options={resolvedBundleOptions}
                  placeholder="Search bundle..."
                  loading={isBundleLoading || isBundleFetching}
                />

                <p className="mt-1.5 text-xs leading-5 text-gray-500">
                  Select an existing bundle. To create a new bundle, first create it from the
                  Bundles section, then return here to use it in this banner.
                </p>
              </div>
            )}

            {/* Bundles */}

            {shouldShowMultiBundleSelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Bundles</label>

                <MultiSelectList
                  options={resolvedBundleOptions}
                  selectedIds={bundleIds}
                  selectedLabels={bundleLabels}
                  onChange={setBundleIds}
                  search={bundleSearch}
                  onSearchChange={setBundleSearch}
                  placeholder="Select bundles..."
                  isLoading={isBundleLoading || isBundleFetching}
                  itemLabel="bundle"
                />

                <p className="mt-1.5 text-xs leading-5 text-gray-500">
                  Select existing bundles only. Create bundles first from the Bundles section.
                </p>
              </div>
            )}

            {/* Category */}

            {shouldShowSingleCategorySelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Category</label>

                <SearchableSelect
                  value={categoryId}
                  onChange={setCategoryId}
                  options={resolvedCategoryOptions}
                  placeholder="Search category..."
                  loading={isCategoryLoading}
                />
              </div>
            )}

            {/* Categories */}

            {shouldShowMultiCategorySelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Categories</label>

                <MultiSelectList
                  options={resolvedCategoryOptions}
                  selectedIds={categoryIds}
                  selectedLabels={categoryLabels}
                  onChange={setCategoryIds}
                  search={categorySearch}
                  onSearchChange={setCategorySearch}
                  placeholder="Select categories..."
                  isLoading={isCategoryLoading}
                  itemLabel="category"
                />
              </div>
            )}

            {/* Brand */}

            {shouldShowSingleBrandSelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Brand</label>

                <SearchableSelect
                  value={brandId}
                  onChange={setBrandId}
                  options={resolvedBrandOptions}
                  placeholder="Search brand..."
                  loading={isBrandLoading}
                />
              </div>
            )}

            {/* Brands */}

            {shouldShowMultiBrandSelector && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Brands</label>

                <MultiSelectList
                  options={resolvedBrandOptions}
                  selectedIds={brandIds}
                  selectedLabels={brandLabels}
                  onChange={setBrandIds}
                  search={brandSearch}
                  onSearchChange={setBrandSearch}
                  placeholder="Select brands..."
                  isLoading={isBrandLoading}
                  itemLabel="brand"
                />
              </div>
            )}

            {/* Custom URL */}

            {linkType === 'custom' && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Custom URL</label>

                <input
                  type="url"
                  value={customUrl}
                  onChange={(event) => setCustomUrl(event.target.value)}
                  placeholder="https://example.com"
                  disabled={isFormDisabled}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
                />
              </div>
            )}
          </div>
        </section>

        {/* SCHEDULE & SETTINGS */}

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-gray-900">Schedule & Settings</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {/* Sort Order */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Sort Order</label>

              <input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    sortOrder: Number(event.target.value),
                  }))
                }
                disabled={isFormDisabled}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
              />
            </div>

            {/* Start */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Start At</label>

              <input
                type="datetime-local"
                value={form.startAt}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    startAt: event.target.value,
                  }))
                }
                disabled={isFormDisabled}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
              />
            </div>

            {/* End */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">End At</label>

              <input
                type="datetime-local"
                value={form.endAt}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    endAt: event.target.value,
                  }))
                }
                disabled={isFormDisabled}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-gray-100"
              />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  isActive: event.target.checked,
                }))
              }
              disabled={isFormDisabled}
              className="h-4 w-4 rounded border-gray-300 accent-[#1F5C45]"
            />

            <span className="text-sm font-medium text-gray-700">Active banner</span>
          </label>
        </section>

        {/* ACTIONS */}

        <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isFormDisabled}
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isFormDisabled || !desktopImage?.mediaId}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />

                {isEditMode ? 'Updating...' : 'Creating...'}
              </>
            ) : isEditMode ? (
              'Update Banner'
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Create Banner
              </>
            )}
          </button>
        </div>
      </form>

      {/* MEDIA PICKER */}

      {mediaPicker && bannerMediaFolder && (
        <MediaPickerModal
          open
          selectedMediaIds={
            mediaPicker === 'desktop'
              ? desktopImage?.mediaId
                ? [desktopImage.mediaId]
                : []
              : mobileImage?.mediaId
                ? [mobileImage.mediaId]
                : []
          }
          mediaFolder={bannerMediaFolder}
          singleSelect
          title={
            mediaPicker === 'desktop' ? 'Select desktop banner image' : 'Select mobile banner image'
          }
          description="Select an image from the Banners media folder."
          confirmLabel="Use image"
          onClose={() => setMediaPicker(null)}
          onConfirm={(mediaIds, selectedMediaItems) => {
            const media = selectedMediaItems[0];

            if (!media || !mediaIds[0]) {
              return;
            }

            handleMediaSelect(media);
          }}
        />
      )}
    </>
  );
}
