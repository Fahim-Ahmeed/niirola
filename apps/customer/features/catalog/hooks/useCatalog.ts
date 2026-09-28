
"use client";

import { useMemo } from "react";

import {
  useGetCatalogBundlesQuery,
  useGetCatalogProductsQuery,
} from "@/features/catalog/api/catalogApi";

import type {
  CatalogFilterType,
  CatalogItem,
} from "@/features/catalog/types/catalog.types";

import { normalizeCatalog } from "@/features/catalog/utils/catalog.utils";

export function useCatalog(
  type: CatalogFilterType = "all",
) {
  const {
    data: productsData,
    isLoading: isProductsLoading,
    isFetching: isProductsFetching,
    isError: isProductsError,
  } = useGetCatalogProductsQuery();

  const {
    data: bundlesData,
    isLoading: isBundlesLoading,
    isFetching: isBundlesFetching,
    isError: isBundlesError,
  } = useGetCatalogBundlesQuery();

  const catalogItems = useMemo(() => {
    const items = normalizeCatalog(
      productsData?.data ?? [],
      bundlesData?.data?.bundles ?? [],
    );

    if (type === "product") {
      return items.filter(
        (item) => item.type === "product",
      );
    }

    if (type === "bundle") {
      return items.filter(
        (item) => item.type === "bundle",
      );
    }

    return items;
  }, [
    productsData?.data,
    bundlesData?.data?.bundles,
    type,
  ]);

  const isLoading =
    isProductsLoading || isBundlesLoading;

  const isFetching =
    isProductsFetching || isBundlesFetching;

  const isError =
    isProductsError || isBundlesError;

  return {
    items: catalogItems as CatalogItem[],
    products: productsData?.data ?? [],
    bundles: bundlesData?.data?.bundles ?? [],
    isLoading,
    isFetching,
    isError,
  };
}
