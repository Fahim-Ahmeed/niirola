"use client";

import { useEffect } from "react";

const RECENTLY_VIEWED_KEY = "niroola:recently-viewed-products";
const MAX_RECENTLY_VIEWED = 10;

const isValidProductId = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const readRecentlyViewedIds = (): string[] => {
  try {
    const stored = window.localStorage.getItem(RECENTLY_VIEWED_KEY);

    if (!stored) {
      return [];
    }

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(isValidProductId)
      .slice(0, MAX_RECENTLY_VIEWED);
  } catch {
    return [];
  }
};

export default function useRecentlyViewedProducts(
  productId?: string,
) {
  useEffect(() => {
    if (!productId) {
      return;
    }

    const existingIds = readRecentlyViewedIds().filter(
      (id) => id !== productId,
    );

    const updatedIds = [
      productId,
      ...existingIds,
    ].slice(0, MAX_RECENTLY_VIEWED);

    try {
      window.localStorage.setItem(
        RECENTLY_VIEWED_KEY,
        JSON.stringify(updatedIds),
      );
    } catch {
      // Ignore storage errors.
    }
  }, [productId]);
}