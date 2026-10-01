'use client';

import type { FormEvent } from 'react';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Plus, Trash2 } from 'lucide-react';

import type { AdminMedia, MediaFolder } from '@/features/admin/media/types/media.types';

import { useBrandOptions } from '@/features/admin/brands/hooks/useBrands';
import { useCategoryOptions } from '@/features/admin/categories/hooks/useCategories';

import type {
  CreateProductDraftPayload,
  CreateProductPayload,
  UpdateProductDraftPayload,
  UpdateProductPayload,
} from '../api/product.api';

import ProductImageSelector from './ProductImageSelector';
import type { ProductImageSelection } from './ProductImageSelector';

import ProductVariantForm from '../variants/components/ProductVariantForm';

import SearchableSelect from '@/components/SearchableSelect';

import type {
  ProductCreationVariantPayload,
  ProductVariantFormValue,
} from '../variants/types/product-variant.types';

import { loadProductDraft, saveProductDraft } from '../utils/productDraftStorage';

/*
 * ----------------------------------------------------------
 * TYPES
 * ----------------------------------------------------------
 */

interface ProductFormInitialData {
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  brand: string;
  categories: string[];
  status: 'active' | 'inactive' | 'draft';
  condition: 'new' | 'box_packed';
  videoUrl?: string;
  images: ProductImageSelection[];
  attributes: Record<string, string>;
  variants?: ProductCreationVariantPayload[];
}

type ProductFormBaseProps = {
  mediaItems?: AdminMedia[];

  isMediaLoading?: boolean;

  productMediaFolder?: MediaFolder;

  variantMediaFolder?: MediaFolder;

  isSubmitting?: boolean;

  onCancel?: () => void;

  draftId?: string;
};

type ProductFormCreateProps = ProductFormBaseProps & {
  mode: 'create';

  initialData?: Partial<ProductFormInitialData>;

  onSubmit: (payload: CreateProductPayload) => Promise<void> | void;

  onSaveDraft?: (payload: CreateProductDraftPayload) => Promise<void> | void;
};

type ProductFormEditProps = ProductFormBaseProps & {
  mode: 'edit';

  initialData: ProductFormInitialData;

  onSubmit: (payload: UpdateProductPayload) => Promise<void> | void;

  onSaveDraft?: (payload: UpdateProductDraftPayload) => Promise<void> | void;
};

type ProductFormProps = ProductFormCreateProps | ProductFormEditProps;

/*
 * ----------------------------------------------------------
 * HELPERS
 * ----------------------------------------------------------
 */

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
    return [];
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

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const createInitialVariant = (): ProductVariantFormValue => ({
  sku: '',
  price: '',
  discountPrice: '',
  buyingPrice: '',
  stockQuantity: '',
  lowStockThreshold: '5',
  unitName: '',
  weight: '',
  attributes: {},
  images: [],
  isActive: true,
});

const toVariantFormValue = (variant: ProductCreationVariantPayload): ProductVariantFormValue => ({
  sku: variant.sku ?? '',
  price: variant.price !== undefined ? String(variant.price) : '',
  discountPrice: variant.discountPrice !== undefined ? String(variant.discountPrice) : '',
  buyingPrice: variant.buyingPrice !== undefined ? String(variant.buyingPrice) : '',
  stockQuantity: variant.stockQuantity !== undefined ? String(variant.stockQuantity) : '',
  lowStockThreshold:
    variant.lowStockThreshold !== undefined ? String(variant.lowStockThreshold) : '5',
  unitName: variant.unitName ?? '',
  weight: variant.weight !== undefined ? String(variant.weight) : '',
  attributes: variant.attributes ?? {},
  images: variant.images ?? [],
  isActive: variant.isActive ?? true,
});

const toVariantPayload = (variant: ProductVariantFormValue): ProductCreationVariantPayload => {
  const price = Number(variant.price);
  const buyingPrice = Number(variant.buyingPrice);
  const stockQuantity = Number(variant.stockQuantity);
  const lowStockThreshold = Number(variant.lowStockThreshold);
  const weight = Number(variant.weight);

  const discountPrice =
    variant.discountPrice.trim() === '' ? undefined : Number(variant.discountPrice);

  return {
    sku: variant.sku.trim().toUpperCase(),
    price,
    buyingPrice,
    stockQuantity,
    lowStockThreshold,
    weight,

    ...(discountPrice !== undefined ? { discountPrice } : {}),

    unitName: variant.unitName.trim() || undefined,

    attributes: Object.fromEntries(
      Object.entries(variant.attributes ?? {})
        .map(([key, value]) => [key.trim(), value.trim()])
        .filter(([key, value]) => key && value),
    ),

    images: (variant.images ?? []).map((image) => ({
      mediaId: image.mediaId,
      alt: image.alt?.trim() || undefined,
      isPrimary: image.isPrimary ?? false,
      sortOrder: image.sortOrder ?? 0,
    })),

    isActive: variant.isActive,
  };
};

const parseNumber = (value: string): number => {
  if (value.trim() === '') {
    return NaN;
  }

  return Number(value);
};

/*
 * ----------------------------------------------------------
 * LOCAL DRAFT STATE
 * ----------------------------------------------------------
 */

type ProductDraftInitialState = {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  brand: string;
  categories: string[];
  status: 'active' | 'inactive' | 'draft';
  condition: 'new' | 'box_packed';
  videoUrl: string;
  images: ProductImageSelection[];
  attributes: Record<string, string>;
  variants: ProductVariantFormValue[];
};

const getInitialState = (
  initialData: Partial<ProductFormInitialData> | undefined,
  draftId: string | undefined,
  isEditMode: boolean,
): ProductDraftInitialState => {
  const fallbackState: ProductDraftInitialState = {
    name: initialData?.name ?? '',
    slug: initialData?.slug ?? '',
    shortDescription: initialData?.shortDescription ?? '',
    description: initialData?.description ?? '',
    brand: initialData?.brand ?? '',
    categories: initialData?.categories ?? [],
    status: initialData?.status ?? 'active',
    condition: initialData?.condition ?? 'new',
    videoUrl: initialData?.videoUrl ?? '',
    images: initialData?.images ?? [],
    attributes: initialData?.attributes ?? {},
    variants: initialData?.variants?.map(toVariantFormValue) ?? [],
  };
  const draft = loadProductDraft(draftId);

  if (!draft || isEditMode) {
    return fallbackState;
  }

  return {
    name: draft.name,
    slug: draft.slug,
    shortDescription: draft.shortDescription,
    description: draft.description,
    brand: draft.brand,
    categories: draft.categories ?? [],
    status: draft.status,
    condition: draft.condition,
    videoUrl: draft.videoUrl,
    images: draft.images ?? [],
    attributes: draft.attributes ?? {},
    variants: isEditMode ? [] : draft.variants?.length ? draft.variants : [createInitialVariant()],
  };
};

/*
 * ----------------------------------------------------------
 * HYDRATION GATE
 * ----------------------------------------------------------
 */

const emptySubscribe = () => () => {};

const getServerHydrationSnapshot = () => false;

const getClientHydrationSnapshot = () => true;

/*
 * ----------------------------------------------------------
 * FORM CONTENT
 * ----------------------------------------------------------
 */

function ProductFormContent({
  mode,
  initialData,
  mediaItems = [],
  isMediaLoading = false,
  productMediaFolder,
  variantMediaFolder,
  isSubmitting = false,
  onSubmit,
  onCancel,
  draftId,
  ...rest
}: ProductFormProps) {
  const isEditMode = mode === 'edit';

  const onSaveDraft = 'onSaveDraft' in rest ? rest.onSaveDraft : undefined;

  const isDatabaseDraft = isEditMode && initialData?.status === 'draft';

  /*
   * --------------------------------------------------------
   * INITIAL STATE
   * --------------------------------------------------------
   */

  const initialState = getInitialState(initialData, draftId, isEditMode);

  /*
   * --------------------------------------------------------
   * PRODUCT INFORMATION
   * --------------------------------------------------------
   */

  const [name, setName] = useState(initialState.name);

  const [slug, setSlug] = useState(initialState.slug);

  const [shortDescription, setShortDescription] = useState(initialState.shortDescription);

  const [description, setDescription] = useState(initialState.description);

  const [brand, setBrand] = useState(initialState.brand);

  const [categories, setCategories] = useState<string[]>(initialState.categories);

  /*
   * --------------------------------------------------------
   * SERVER-SIDE BRAND OPTIONS
   * --------------------------------------------------------
   */

  const {
    options: brandOptions = [],
    selectedOption: selectedBrandOption,
    hasMore: hasMoreBrands = false,
    setSearch: setBrandSearch,
    loadMore: loadMoreBrands,
    isLoading: isBrandsLoading = false,
    isLoadingMore: isBrandsLoadingMore = false,
  } = useBrandOptions(brand);

  /*
   * --------------------------------------------------------
   * SERVER-SIDE CATEGORY OPTIONS
   * --------------------------------------------------------
   */

  const {
    options: categoryOptions,
    selectedOptions: selectedCategoryOptions,
    setSearch: setCategorySearch,
    loadMore: loadMoreCategories,
    hasMore: hasMoreCategories,
    isLoading: isCategoryLoading,
    isLoadingMore: isCategoryLoadingMore,
  } = useCategoryOptions(categories);

  /*
   * --------------------------------------------------------
   * PRODUCT SETTINGS
   * --------------------------------------------------------
   */

  const [condition, setCondition] = useState<'new' | 'box_packed'>(initialState.condition);

  const [videoUrl, setVideoUrl] = useState(initialState.videoUrl);

  /*
   * --------------------------------------------------------
   * PRODUCT MEDIA
   * --------------------------------------------------------
   */

  const [images, setImages] = useState<ProductImageSelection[]>(initialState.images);

  /*
   * --------------------------------------------------------
   * PRODUCT ATTRIBUTES
   * --------------------------------------------------------
   */

  const [attributeEntries, setAttributeEntries] = useState<AttributeEntry[]>(() =>
    getAttributeEntries(initialState.attributes),
  );

  /*
   * --------------------------------------------------------
   * VARIANTS
   * --------------------------------------------------------
   */

  const [variants, setVariants] = useState<ProductVariantFormValue[]>(() => {
    if (isEditMode) {
      return [createInitialVariant()];
    }

    if (initialState.variants.length > 0) {
      return initialState.variants;
    }

    return [createInitialVariant()];
  });

  /*
   * --------------------------------------------------------
   * VALIDATION
   * --------------------------------------------------------
   */

  const [errors, setErrors] = useState<Record<string, string>>({});

  /*
   * --------------------------------------------------------
   * MEDIA FILTER
   * --------------------------------------------------------
   */

  const mediaImages = useMemo(
    () =>
      mediaItems.filter(
        (media) =>
          media.resourceType === 'image' && media.folder?.cloudinaryPath === 'niirola/products',
      ),
    [mediaItems],
  );

  /*
   * --------------------------------------------------------
   * AUTO SAVE LOCAL DRAFT
   * --------------------------------------------------------
   */

  useEffect(() => {
    if (isSubmitting) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      saveProductDraft(
        {
          name,
          slug,
          shortDescription,
          description,
          brand,
          categories,
          status: isDatabaseDraft ? 'draft' : isEditMode ? 'active' : 'draft',
          condition,
          videoUrl,
          images,
          attributes: buildAttributes(attributeEntries),
          variants: isEditMode ? [] : variants,
          savedAt: Date.now(),
        },
        draftId,
      );
    }, 500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    name,
    slug,
    shortDescription,
    description,
    brand,
    categories,
    condition,
    videoUrl,
    images,
    attributeEntries,
    variants,
    isEditMode,
    isDatabaseDraft,
    draftId,
    isSubmitting,
  ]);

  /*
   * --------------------------------------------------------
   * PRODUCT NAME
   * --------------------------------------------------------
   */

  const handleNameChange = (value: string) => {
    setName(value);

    if (!isEditMode) {
      setSlug(slugify(value));
    }

    setErrors((current) => ({
      ...current,
      name: '',
      slug: '',
    }));
  };

  /*
   * --------------------------------------------------------
   * CATEGORY HANDLERS
   * --------------------------------------------------------
   */

  const handleAddCategory = (categoryId: string) => {
    if (!categoryId) {
      return;
    }

    setCategories((current) => {
      if (current.includes(categoryId)) {
        return current;
      }

      return [...current, categoryId];
    });

    setErrors((current) => ({
      ...current,
      categories: '',
    }));
  };

  const handleRemoveCategory = (categoryId: string) => {
    setCategories((current) => current.filter((id) => id !== categoryId));
  };

  /*
   * --------------------------------------------------------
   * PRODUCT ATTRIBUTES
   * --------------------------------------------------------
   */

  const handleAttributeChange = (id: string, field: 'key' | 'value', value: string) => {
    setAttributeEntries((current) =>
      current.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              [field]: value,
            }
          : entry,
      ),
    );
  };

  const handleAddAttribute = () => {
    setAttributeEntries((current) => [...current, createAttributeEntry()]);
  };

  const handleRemoveAttribute = (id: string) => {
    setAttributeEntries((current) => current.filter((entry) => entry.id !== id));
  };

  /*
   * --------------------------------------------------------
   * VARIANT HANDLERS
   * --------------------------------------------------------
   */

  const handleVariantChange = (index: number, value: ProductVariantFormValue) => {
    setVariants((current) =>
      current.map((variant, variantIndex) => (variantIndex === index ? value : variant)),
    );

    setErrors((current) => {
      const next = { ...current };

      delete next[`variant-${index}-sku`];
      delete next[`variant-${index}-price`];
      delete next[`variant-${index}-discountPrice`];
      delete next[`variant-${index}-buyingPrice`];
      delete next[`variant-${index}-stockQuantity`];
      delete next[`variant-${index}-lowStockThreshold`];
      delete next[`variant-${index}-weight`];

      return next;
    });
  };

  const handleAddVariant = () => {
    setVariants((current) => [...current, createInitialVariant()]);

    setErrors((current) => ({
      ...current,
      variants: '',
    }));
  };

  const handleRemoveVariant = (index: number) => {
    setVariants((current) => current.filter((_, variantIndex) => variantIndex !== index));

    setErrors((current) => {
      const next = { ...current };

      Object.keys(next).forEach((key) => {
        if (key.startsWith(`variant-${index}-`)) {
          delete next[key];
        }
      });

      return next;
    });
  };

  /*
   * --------------------------------------------------------
   * STRICT VALIDATION
   * --------------------------------------------------------
   */

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!name.trim()) {
      nextErrors.name = 'Product name is required';
    } else if (name.trim().length < 2) {
      nextErrors.name = 'Product name must be at least 2 characters';
    }

    if (!slug.trim()) {
      nextErrors.slug = 'Slug is required';
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())) {
      nextErrors.slug = 'Slug must contain only lowercase letters, numbers, and hyphens';
    }

    if (!description.trim()) {
      nextErrors.description = 'Description is required';
    } else if (description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters';
    }

    if (!brand) {
      nextErrors.brand = 'Brand is required';
    }

    if (categories.length === 0) {
      nextErrors.categories = 'At least one category is required';
    }

    if (images.length === 0) {
      nextErrors.images = 'At least one product image is required';
    } else {
      const primaryImages = images.filter((image) => image.isPrimary);

      if (primaryImages.length !== 1) {
        nextErrors.images = 'Exactly one primary product image is required';
      }
    }

    /*
     * Only complete product creation needs
     * variant validation.
     */

    if (!isEditMode) {
      if (variants.length === 0) {
        nextErrors.variants = 'At least one product variant is required';
      }

      /*
       * DUPLICATE SKU VALIDATION
       */

      const skuIndexes = new Map<string, number[]>();

      variants.forEach((variant, index) => {
        const sku = variant.sku.trim().toUpperCase();

        if (!sku) {
          return;
        }

        const indexes = skuIndexes.get(sku) ?? [];

        indexes.push(index);
        skuIndexes.set(sku, indexes);
      });

      skuIndexes.forEach((indexes) => {
        if (indexes.length > 1) {
          indexes.forEach((index) => {
            nextErrors[`variant-${index}-sku`] = `Variant ${index + 1}: SKU must be unique`;
          });
        }
      });

      /*
       * ACTIVE VARIANT VALIDATION
       */

      if (variants.length > 0 && !variants.some((variant) => variant.isActive)) {
        nextErrors.variants = 'At least one active product variant is required';
      }

      /*
       * INDIVIDUAL VARIANT VALIDATION
       */

      variants.forEach((variant, index) => {
        if (!variant.sku.trim()) {
          nextErrors[`variant-${index}-sku`] = `Variant ${index + 1}: SKU is required`;
        }

        const price = parseNumber(variant.price);

        if (variant.price.trim() === '') {
          nextErrors[`variant-${index}-price`] = `Variant ${index + 1}: price is required`;
        } else if (!Number.isFinite(price)) {
          nextErrors[`variant-${index}-price`] =
            `Variant ${index + 1}: price must be a valid number`;
        } else if (price < 0) {
          nextErrors[`variant-${index}-price`] = `Variant ${index + 1}: price cannot be negative`;
        }

        if (variant.discountPrice.trim() !== '') {
          const discountPrice = parseNumber(variant.discountPrice);

          if (!Number.isFinite(discountPrice)) {
            nextErrors[`variant-${index}-discountPrice`] =
              `Variant ${index + 1}: discount price must be a valid number`;
          } else if (discountPrice < 0) {
            nextErrors[`variant-${index}-discountPrice`] =
              `Variant ${index + 1}: discount price cannot be negative`;
          } else if (Number.isFinite(price) && discountPrice > price) {
            nextErrors[`variant-${index}-discountPrice`] =
              `Variant ${index + 1}: discount price cannot be greater than price`;
          }
        }

        const buyingPrice = parseNumber(variant.buyingPrice);

        if (variant.buyingPrice.trim() === '') {
          nextErrors[`variant-${index}-buyingPrice`] =
            `Variant ${index + 1}: buying price is required`;
        } else if (!Number.isFinite(buyingPrice)) {
          nextErrors[`variant-${index}-buyingPrice`] =
            `Variant ${index + 1}: buying price must be a valid number`;
        } else if (buyingPrice < 0) {
          nextErrors[`variant-${index}-buyingPrice`] =
            `Variant ${index + 1}: buying price cannot be negative`;
        } else if (Number.isFinite(price) && buyingPrice > price) {
          nextErrors[`variant-${index}-buyingPrice`] =
            `Variant ${index + 1}: buying price cannot be greater than price`;
        }

        const stockQuantity = parseNumber(variant.stockQuantity);

        if (variant.stockQuantity.trim() === '') {
          nextErrors[`variant-${index}-stockQuantity`] =
            `Variant ${index + 1}: stock quantity is required`;
        } else if (!Number.isFinite(stockQuantity)) {
          nextErrors[`variant-${index}-stockQuantity`] =
            `Variant ${index + 1}: stock quantity must be a valid number`;
        } else if (stockQuantity < 0) {
          nextErrors[`variant-${index}-stockQuantity`] =
            `Variant ${index + 1}: stock quantity cannot be negative`;
        } else if (!Number.isInteger(stockQuantity)) {
          nextErrors[`variant-${index}-stockQuantity`] =
            `Variant ${index + 1}: stock quantity must be a whole number`;
        }

        const lowStockThreshold = parseNumber(variant.lowStockThreshold);

        if (variant.lowStockThreshold.trim() === '') {
          nextErrors[`variant-${index}-lowStockThreshold`] =
            `Variant ${index + 1}: low stock threshold is required`;
        } else if (!Number.isFinite(lowStockThreshold)) {
          nextErrors[`variant-${index}-lowStockThreshold`] =
            `Variant ${index + 1}: low stock threshold must be a valid number`;
        } else if (lowStockThreshold < 0) {
          nextErrors[`variant-${index}-lowStockThreshold`] =
            `Variant ${index + 1}: low stock threshold cannot be negative`;
        } else if (!Number.isInteger(lowStockThreshold)) {
          nextErrors[`variant-${index}-lowStockThreshold`] =
            `Variant ${index + 1}: low stock threshold must be a whole number`;
        }

        const weight = parseNumber(variant.weight);

        if (variant.weight.trim() === '') {
          nextErrors[`variant-${index}-weight`] = `Variant ${index + 1}: weight is required`;
        } else if (!Number.isFinite(weight)) {
          nextErrors[`variant-${index}-weight`] =
            `Variant ${index + 1}: weight must be a valid number`;
        } else if (weight < 1) {
          nextErrors[`variant-${index}-weight`] =
            `Variant ${index + 1}: weight must be at least 1 gram`;
        } else if (!Number.isInteger(weight)) {
          nextErrors[`variant-${index}-weight`] =
            `Variant ${index + 1}: weight must be a whole number of grams`;
        }
      });
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  /*
   * --------------------------------------------------------
   * BUILD DRAFT PAYLOAD
   * --------------------------------------------------------
   */

  const buildDraftPayload = (): CreateProductDraftPayload => ({
    name: name.trim() || undefined,
    slug: slug.trim() || undefined,
    shortDescription: shortDescription.trim() || undefined,
    description: description.trim() || undefined,
    brand: brand || undefined,
    categories: categories.length > 0 ? categories : undefined,
    condition,
    videoUrl: videoUrl.trim() || undefined,

    images: images.map((image) => ({
      mediaId: image.mediaId,
      alt: image.alt?.trim() || undefined,
      isPrimary: image.isPrimary,
      sortOrder: image.sortOrder,
    })),

    attributes: buildAttributes(attributeEntries),
  });

  /*
   * --------------------------------------------------------
   * SAVE DATABASE DRAFT
   * --------------------------------------------------------
   */

  const handleSaveDraft = async () => {
    if (!onSaveDraft) {
      return;
    }

    const payload = buildDraftPayload();

    await onSaveDraft(payload);
  };

  /*
   * --------------------------------------------------------
   * SUBMIT
   * --------------------------------------------------------
   */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    /*
     * Database draft edit uses the
     * permissive Update Draft operation.
     */

    if (isDatabaseDraft) {
      await handleSaveDraft();
      return;
    }

    /*
     * Normal Create / Edit uses
     * strict validation.
     */

    if (!validate()) {
      return;
    }

    const cleanedAttributes = buildAttributes(attributeEntries);

    const basePayload = {
      name: name.trim(),
      slug: slug.trim(),
      shortDescription: shortDescription.trim() || undefined,
      description: description.trim(),
      brand,
      categories,
      condition,
      videoUrl: videoUrl.trim() || undefined,

      images: images.map((image) => ({
        mediaId: image.mediaId,
        alt: image.alt?.trim() || undefined,
        isPrimary: image.isPrimary,
        sortOrder: image.sortOrder,
      })),

      attributes: cleanedAttributes,
    };

    if (isEditMode) {
      await onSubmit(basePayload as UpdateProductPayload);

      return;
    }

    const createPayload: CreateProductPayload = {
      ...basePayload,
      status: 'active',
      initialSoldCount: 0,
      variants: variants.map(toVariantPayload),
    };

    await onSubmit(createPayload);
  };

  /*
   * --------------------------------------------------------
   * BUTTON LABELS
   * --------------------------------------------------------
   */

  const submitLabel = isDatabaseDraft
    ? 'Update Draft'
    : isEditMode
      ? 'Update Product'
      : 'Create Product';

  const submittingLabel = isDatabaseDraft
    ? 'Updating Draft...'
    : isEditMode
      ? 'Updating Product...'
      : 'Creating Product...';

  /*
   * --------------------------------------------------------
   * SELECT LOADING STATES
   * --------------------------------------------------------
   */

  const isBrandSelectorLoading = isBrandsLoading;

  const isBrandSelectorLoadingMore = isBrandsLoadingMore;

  const isCategorySelectorLoading = isCategoryLoading;

  const isCategorySelectorLoadingMore = isCategoryLoadingMore;

  /*
   * --------------------------------------------------------
   * RENDER
   * --------------------------------------------------------
   */

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* ======================================================
          PRODUCT INFORMATION
          ====================================================== */}

      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-[#164536]">Product Information</h2>

          <p className="mt-1 text-sm text-[#6F8075]">
            Add the basic information customers will see about this product.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* PRODUCT NAME */}

          <div className="md:col-span-2">
            <label htmlFor="product-name" className="mb-2 block text-sm font-medium text-[#164536]">
              Product Name
            </label>

            <input
              id="product-name"
              type="text"
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              disabled={isSubmitting}
              placeholder="Enter product name"
              className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-4 text-sm text-[#164536] outline-none transition placeholder:text-[#9AA9A1] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F6F8F7]"
            />

            {errors.name && <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>}
          </div>

          {/* SLUG */}

          <div>
            <label htmlFor="product-slug" className="mb-2 block text-sm font-medium text-[#164536]">
              Slug
            </label>

            <input
              id="product-slug"
              type="text"
              value={slug}
              onChange={(event) => {
                setSlug(event.target.value.toLowerCase());

                setErrors((current) => ({
                  ...current,
                  slug: '',
                }));
              }}
              disabled={isSubmitting}
              placeholder="product-slug"
              className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-4 text-sm text-[#164536] outline-none transition placeholder:text-[#9AA9A1] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F6F8F7]"
            />

            {errors.slug && <p className="mt-1.5 text-xs text-red-600">{errors.slug}</p>}
          </div>

          {/* BRAND */}

          <div>
            <label
              htmlFor="product-brand"
              className="mb-2 block text-sm font-medium text-[#164536]"
            >
              Brand
            </label>

            <SearchableSelect
              value={brand}
              options={brandOptions}
              selectedOption={selectedBrandOption}
              onChange={(value) => {
                setBrand(value);

                setErrors((current) => ({
                  ...current,
                  brand: '',
                }));
              }}
              onSearch={setBrandSearch}
              hasMore={hasMoreBrands}
              onLoadMore={loadMoreBrands}
              placeholder="Select brand"
              searchPlaceholder="Search brands..."
              emptyText="No brands found."
              disabled={isSubmitting}
              loading={isBrandSelectorLoading}
              loadingMore={isBrandSelectorLoadingMore}
              clearable
            />

            {errors.brand && <p className="mt-1.5 text-xs text-red-600">{errors.brand}</p>}
          </div>

          {/* CATEGORIES */}

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-[#164536]">Categories</label>

            <SearchableSelect
              value=""
              options={categoryOptions.filter((option) => !categories.includes(option.value))}
              onChange={handleAddCategory}
              onSearch={setCategorySearch}
              hasMore={hasMoreCategories}
              onLoadMore={loadMoreCategories}
              placeholder={categories.length > 0 ? 'Add another category' : 'Select categories'}
              searchPlaceholder="Search category..."
              emptyText="No categories found."
              disabled={isSubmitting}
              loading={isCategorySelectorLoading}
              loadingMore={isCategorySelectorLoadingMore}
            />

            {selectedCategoryOptions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedCategoryOptions.map((category) => (
                  <div
                    key={category.value}
                    className="flex items-center gap-2 rounded-full border border-[#D9A6A1] bg-[#F6E9E7] px-3 py-1.5 text-sm text-[#164536]"
                  >
                    <span>{category.label}</span>

                    <button
                      type="button"
                      onClick={() => handleRemoveCategory(category.value)}
                      disabled={isSubmitting}
                      aria-label={`Remove ${category.label}`}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[#B9827D] transition hover:bg-white hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            {errors.categories && (
              <p className="mt-1.5 text-xs text-red-600">{errors.categories}</p>
            )}
          </div>

          {/* SHORT DESCRIPTION */}

          <div className="md:col-span-2">
            <label
              htmlFor="product-short-description"
              className="mb-2 block text-sm font-medium text-[#164536]"
            >
              Short Description
            </label>

            <textarea
              id="product-short-description"
              value={shortDescription}
              onChange={(event) => setShortDescription(event.target.value)}
              disabled={isSubmitting}
              maxLength={500}
              rows={3}
              placeholder="Short product summary"
              className="w-full resize-none rounded-xl border border-[#DCE5DF] bg-white px-4 py-3 text-sm text-[#164536] outline-none transition placeholder:text-[#9AA9A1] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F6F8F7]"
            />

            <div className="mt-1 flex justify-end text-xs text-[#8A9991]">
              {shortDescription.length}/500
            </div>
          </div>

          {/* DESCRIPTION */}

          <div className="md:col-span-2">
            <label
              htmlFor="product-description"
              className="mb-2 block text-sm font-medium text-[#164536]"
            >
              Description
            </label>

            <textarea
              id="product-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);

                setErrors((current) => ({
                  ...current,
                  description: '',
                }));
              }}
              disabled={isSubmitting}
              rows={7}
              placeholder="Write the full product description"
              className="w-full resize-y rounded-xl border border-[#DCE5DF] bg-white px-4 py-3 text-sm text-[#164536] outline-none transition placeholder:text-[#9AA9A1] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F6F8F7]"
            />

            {errors.description && (
              <p className="mt-1.5 text-xs text-red-600">{errors.description}</p>
            )}
          </div>
        </div>
      </section>

      {/* ======================================================
          PRODUCT SETTINGS
          ====================================================== */}

      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-[#164536]">Product Settings</h2>

          <p className="mt-1 text-sm text-[#6F8075]">
            Configure product condition and additional product information.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* CONDITION */}

          <div>
            <label
              htmlFor="product-condition"
              className="mb-2 block text-sm font-medium text-[#164536]"
            >
              Condition
            </label>

            <select
              id="product-condition"
              value={condition}
              onChange={(event) => setCondition(event.target.value as 'new' | 'box_packed')}
              disabled={isSubmitting}
              className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-4 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F6F8F7]"
            >
              <option value="new">New</option>

              <option value="box_packed">Box Packed</option>
            </select>
          </div>

          {/* VIDEO */}

          <div className="md:col-span-2">
            <label
              htmlFor="product-video"
              className="mb-2 block text-sm font-medium text-[#164536]"
            >
              YouTube Video URL
            </label>

            <input
              id="product-video"
              type="url"
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
              disabled={isSubmitting}
              placeholder="https://www.youtube.com/watch?v=..."
              className="h-11 w-full rounded-xl border border-[#DCE5DF] bg-white px-4 text-sm text-[#164536] outline-none transition placeholder:text-[#9AA9A1] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F6F8F7]"
            />
          </div>
        </div>
      </section>

      {/* ======================================================
          PRODUCT ATTRIBUTES
          ====================================================== */}

      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#164536]">Product Attributes</h2>

            <p className="mt-1 text-sm text-[#6F8075]">
              Add product-level information such as skin type, finish, ingredients, or material.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddAttribute}
            disabled={isSubmitting}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#CFE0D5] bg-[#E8F1EC] px-3 text-sm font-semibold text-[#1F5C45] transition hover:bg-[#DCEBE2] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus size={15} />
            Add Attribute
          </button>
        </div>

        {attributeEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DCE5DF] bg-[#FAFBFA] px-4 py-8 text-center">
            <p className="text-sm text-[#7B8B82]">No product attributes added yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {attributeEntries.map((entry) => (
              <div key={entry.id} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                <input
                  type="text"
                  value={entry.key}
                  onChange={(event) => handleAttributeChange(entry.id, 'key', event.target.value)}
                  disabled={isSubmitting}
                  placeholder="Attribute name"
                  className="h-10 rounded-xl border border-[#DCE5DF] px-3 text-sm text-[#164536] outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F6F8F7]"
                />

                <input
                  type="text"
                  value={entry.value}
                  onChange={(event) => handleAttributeChange(entry.id, 'value', event.target.value)}
                  disabled={isSubmitting}
                  placeholder="Attribute value"
                  className="h-10 rounded-xl border border-[#DCE5DF] px-3 text-sm text-[#164536] outline-none focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F6F8F7]"
                />

                <button
                  type="button"
                  onClick={() => handleRemoveAttribute(entry.id)}
                  disabled={isSubmitting}
                  aria-label={`Remove ${entry.key || 'attribute'}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#F0D7D4] text-[#B9827D] transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ======================================================
          PRODUCT IMAGES
          ====================================================== */}

      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-[#164536]">Product Images</h2>

          <p className="mt-1 text-sm text-[#6F8075]">
            Select product images from the Niirola Media Library and choose one primary image.
          </p>
        </div>

        <ProductImageSelector
          value={images}
          onChange={(nextImages) => {
            setImages(nextImages);

            setErrors((current) => ({
              ...current,
              images: '',
            }));
          }}
          mediaItems={mediaImages}
          productMediaFolder={productMediaFolder}
          isLoading={isMediaLoading}
          disabled={isSubmitting}
        />

        {errors.images && <p className="mt-2 text-xs text-red-600">{errors.images}</p>}
      </section>

      {/* ======================================================
          INITIAL VARIANTS
          ====================================================== */}

      {!isEditMode && (
        <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#164536]">Initial Variants</h2>

              <p className="mt-1 text-sm text-[#6F8075]">
                Add at least one sellable variant with pricing and inventory information.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddVariant}
              disabled={isSubmitting}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={16} />
              Add Variant
            </button>
          </div>

          {errors.variants && (
            <div className="mb-4 rounded-xl border border-[#F0D7D4] bg-[#FFF8F7] px-4 py-3">
              <p className="text-sm text-red-600">{errors.variants}</p>
            </div>
          )}

          <div className="space-y-5">
            {variants.map((variant, index) => {
              const variantErrors = Object.entries(errors).filter(([key]) =>
                key.startsWith(`variant-${index}-`),
              );

              return (
                <div key={`variant-${index}`}>
                  <ProductVariantForm
                    value={variant}
                    index={index}
                    canRemove={variants.length > 1}
                    disabled={isSubmitting}
                    variantMediaFolder={variantMediaFolder}
                    onChange={(value) => handleVariantChange(index, value)}
                    onRemove={() => handleRemoveVariant(index)}
                  />

                  {variantErrors.length > 0 && (
                    <div className="mt-2 rounded-xl border border-[#F0D7D4] bg-[#FFF8F7] px-4 py-3">
                      <ul className="space-y-1">
                        {variantErrors.map(([key, message]) => (
                          <li key={key} className="text-xs text-red-600">
                            {message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ======================================================
          FORM ACTIONS
          ====================================================== */}

      <div className="flex flex-col-reverse gap-3 border-t border-[#E4EAE6] pt-6 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[#D6E1DA] bg-white px-5 text-sm font-semibold text-[#52665B] transition hover:bg-[#F7F9F8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        )}

        {onSaveDraft && !isDatabaseDraft && !isEditMode && (
          <button
            type="button"
            onClick={() => void handleSaveDraft()}
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[#CFE0D5] bg-[#E8F1EC] px-5 text-sm font-semibold text-[#1F5C45] transition hover:bg-[#DCEBE2] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save Draft'}
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 items-center justify-center rounded-xl bg-[#1F5C45] px-6 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}

/*
 * ----------------------------------------------------------
 * PUBLIC PRODUCT FORM
 * ----------------------------------------------------------
 */

export default function ProductForm(props: ProductFormProps) {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  if (!hydrated) {
    return null;
  }

  return <ProductFormContent {...props} />;
}
