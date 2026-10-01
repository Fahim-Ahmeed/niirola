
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
      variants: parsedDraft.variants ?? [],
      savedAt: parsedDraft.savedAt ?? Date.now(),
    };
  } catch {
    return null;
  }
};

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
