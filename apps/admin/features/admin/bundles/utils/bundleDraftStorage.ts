import type {
  BundleImagePayload,
  CreateBundleItemPayload,
} from '../types/bundle.types';

export type BundleDraft = {
  name: string;
  slug: string;
  sku: string;
  description: string;
  images: BundleImagePayload[];
  items: CreateBundleItemPayload[];
  sellingPrice: string;
  startAt: string;
  endAt: string;
  savedAt: number;
};

const CREATE_DRAFT_KEY = 'niirola:admin:bundle:create:draft';

const getEditDraftKey = (bundleId: string) =>
  `niirola:admin:bundle:edit:${bundleId}:draft`;

const isBrowser = () => typeof window !== 'undefined';

export const saveBundleDraft = (
  draft: BundleDraft,
  bundleId?: string,
): void => {
  if (!isBrowser()) return;

  try {
    const key = bundleId
      ? getEditDraftKey(bundleId)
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

export const loadBundleDraft = (
  bundleId?: string,
): BundleDraft | null => {
  if (!isBrowser()) return null;

  try {
    const key = bundleId
      ? getEditDraftKey(bundleId)
      : CREATE_DRAFT_KEY;

    const storedDraft = localStorage.getItem(key);

    if (!storedDraft) {
      return null;
    }

    const parsedDraft: BundleDraft = JSON.parse(storedDraft);

    if (!parsedDraft || typeof parsedDraft !== 'object') {
      return null;
    }

    return parsedDraft;
  } catch {
    return null;
  }
};

export const clearBundleDraft = (
  bundleId?: string,
): void => {
  if (!isBrowser()) return;

  try {
    const key = bundleId
      ? getEditDraftKey(bundleId)
      : CREATE_DRAFT_KEY;

    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
};