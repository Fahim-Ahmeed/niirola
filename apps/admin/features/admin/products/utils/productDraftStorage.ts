
import type { ProductImageSelection } from '../components/ProductImageSelector';
import type { ProductVariantFormValue } from '../variants/types/product-variant.types';

export type ProductDraft = {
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
  savedAt: number;
};

type LegacyProductDraft = Omit<ProductDraft, 'categories'> & {
  category?: string;
  categories?: string[];
};

const CREATE_DRAFT_KEY = 'niirola:admin:product:create:draft';

const getEditDraftKey = (productId: string) =>
  `niirola:admin:product:edit:${productId}:draft`;

const isBrowser = () => typeof window !== 'undefined';

/*
 * ============================================================
 * VARIANT NORMALIZATION
 * ============================================================
 *
 * localStorage data is runtime data, so it may come from an
 * older version of the form where some fields did not exist.
 *
 * Always normalize variants before returning them from storage
 * so ProductForm can safely use .trim() on string fields.
 */

const normalizeVariant = (
  variant: Partial<ProductVariantFormValue> | null | undefined,
): ProductVariantFormValue => ({
  sku: typeof variant?.sku === 'string' ? variant.sku : '',
  price: typeof variant?.price === 'string' ? variant.price : '',
  discountPrice:
    typeof variant?.discountPrice === 'string'
      ? variant.discountPrice
      : '',
  buyingPrice:
    typeof variant?.buyingPrice === 'string'
      ? variant.buyingPrice
      : '',
  stockQuantity:
    typeof variant?.stockQuantity === 'string'
      ? variant.stockQuantity
      : '',
  lowStockThreshold:
    typeof variant?.lowStockThreshold === 'string'
      ? variant.lowStockThreshold
      : '5',
  unitName:
    typeof variant?.unitName === 'string'
      ? variant.unitName
      : '',
  weight:
    typeof variant?.weight === 'string'
      ? variant.weight
      : '',
  attributes:
    variant?.attributes &&
    typeof variant.attributes === 'object' &&
    !Array.isArray(variant.attributes)
      ? Object.fromEntries(
          Object.entries(variant.attributes).filter(
            ([key, value]) =>
              typeof key === 'string' &&
              typeof value === 'string',
          ),
        )
      : {},
  images: Array.isArray(variant?.images)
    ? variant.images
    : [],
  isActive:
    typeof variant?.isActive === 'boolean'
      ? variant.isActive
      : true,
});

const normalizeVariants = (
  variants: unknown,
): ProductVariantFormValue[] => {
  if (!Array.isArray(variants)) {
    return [];
  }

  return variants.map((variant) =>
    normalizeVariant(
      variant as Partial<ProductVariantFormValue>,
    ),
  );
};

/*
 * ============================================================
 * SAVE DRAFT
 * ============================================================
 */

export const saveProductDraft = (
  draft: ProductDraft,
  productId?: string,
): void => {
  if (!isBrowser()) return;

  try {
    const key = productId
      ? getEditDraftKey(productId)
      : CREATE_DRAFT_KEY;

    localStorage.setItem(
      key,
      JSON.stringify({
        ...draft,
        savedAt: Date.now(),
      }),
    );
  } catch {
    // Draft persistence must never break the form.
  }
};

/*
 * ============================================================
 * LOAD DRAFT
 * ============================================================
 */

export const loadProductDraft = (
  productId?: string,
): ProductDraft | null => {
  if (!isBrowser()) return null;

  try {
    const key = productId
      ? getEditDraftKey(productId)
      : CREATE_DRAFT_KEY;

    const storedDraft = localStorage.getItem(key);

    if (!storedDraft) {
      return null;
    }

    const parsedDraft: LegacyProductDraft = JSON.parse(
      storedDraft,
    );

    if (!parsedDraft || typeof parsedDraft !== 'object') {
      return null;
    }

    /*
     * --------------------------------------------------------
     * CATEGORY MIGRATION
     * --------------------------------------------------------
     *
     * New drafts use:
     *   categories: string[]
     *
     * Old drafts may still have:
     *   category: string
     *
     * Prefer the new categories field. If it does not exist,
     * migrate the old single category into an array.
     */

    const categories =
      Array.isArray(parsedDraft.categories)
        ? parsedDraft.categories
        : parsedDraft.category
          ? [parsedDraft.category]
          : [];

    /*
     * --------------------------------------------------------
     * VARIANT MIGRATION / NORMALIZATION
     * --------------------------------------------------------
     *
     * Old drafts may contain incomplete variant objects.
     * Normalize every variant so all ProductVariantFormValue
     * fields always have safe values.
     */

    const variants = normalizeVariants(
      parsedDraft.variants,
    );

    return {
      name: parsedDraft.name ?? '',
      slug: parsedDraft.slug ?? '',
      shortDescription:
        parsedDraft.shortDescription ?? '',
      description: parsedDraft.description ?? '',
      brand: parsedDraft.brand ?? '',
      categories,
      status: parsedDraft.status ?? 'draft',
      condition: parsedDraft.condition ?? 'new',
      videoUrl: parsedDraft.videoUrl ?? '',
      images: parsedDraft.images ?? [],
      attributes: parsedDraft.attributes ?? {},
      variants,
      savedAt: parsedDraft.savedAt ?? Date.now(),
    };
  } catch {
    return null;
  }
};

/*
 * ============================================================
 * CLEAR DRAFT
 * ============================================================
 */

export const clearProductDraft = (
  productId?: string,
): void => {
  if (!isBrowser()) return;

  try {
    const key = productId
      ? getEditDraftKey(productId)
      : CREATE_DRAFT_KEY;

    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
};
