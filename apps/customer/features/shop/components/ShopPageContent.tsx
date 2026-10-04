"use client";

import { useGetFilteredProductsQuery, useGetProductsQuery } from "@/store/api/productsApi";
import { useRouter, useSearchParams } from "next/navigation";
import type { ProductFilters, ProductSort } from "@/store/api/productsApi";
import { useCategories } from "@/features/categories/hooks/useCategory";
import BannerSection from "@/features/banners/components/BannerSection";
import CatalogEmpty from "@/features/catalog/components/CatalogEmpty";
import CatalogError from "@/features/catalog/components/CatalogError";
import CatalogFilters from "@/features/catalog/components/CatalogFilters";
import CatalogHeader from "@/features/catalog/components/CatalogHeader";
import CatalogPagination from "@/features/catalog/components/CatalogPagination";
import CatalogSearch from "@/features/catalog/components/CatalogSearch";
import CatalogToolbar from "@/features/catalog/components/CatalogToolbar";
import ProductGrid from "@/features/products/components/ProductGrid";
import ProductGridSkeleton from "@/features/products/components/ProductGridSkeleton";
import { useGetBrandsQuery } from "@/store/api/brandApi";
import useProductCampaignBadges from "@/features/banners/hooks/useProductCampaignBadges";
const PRODUCT_SORT_OPTIONS: ProductSort[] = [
  "featured",
  "newest",
  "price_asc",
  "price_desc",
  "rating",
  "best_selling",
];

function isValidProductSort(value: string | null): value is ProductSort {
  return value !== null && PRODUCT_SORT_OPTIONS.includes(value as ProductSort);
}

function getValidPage(value: string | null) {
  const page = Number(value);

  return Number.isInteger(page) && page >= 1 ? page : 1;
}

function getOptionalNumber(value: string | null) {
  if (!value) {
    return undefined;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : undefined;
}

function getOptionalBoolean(value: string | null) {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return undefined;
}

export default function ShopPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { categories } = useCategories();
  const { data: brands = [] } = useGetBrandsQuery();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? undefined;
  const brand = searchParams.get("brand") ?? undefined;

  const minPrice = getOptionalNumber(searchParams.get("minPrice"));

  const maxPrice = getOptionalNumber(searchParams.get("maxPrice"));

  const minRating = getOptionalNumber(searchParams.get("minRating"));

  const inStock = getOptionalBoolean(searchParams.get("inStock"));

  const discount = getOptionalBoolean(searchParams.get("discount"));

  const conditionParam = searchParams.get("condition");

  const condition =
    conditionParam === "new" || conditionParam === "box_packed" ? conditionParam : undefined;

  const sortParam = searchParams.get("sort");

  const sort: ProductSort = isValidProductSort(sortParam) ? sortParam : "featured";

  const { data: maxPriceData } = useGetProductsQuery({
    sort: "price_desc",
    limit: 1,
  });

  const representativeVariant = maxPriceData?.data?.[0]?.representativeVariant;

  const maxAvailablePrice = representativeVariant
    ? representativeVariant.discountPrice !== undefined &&
      representativeVariant.discountPrice < representativeVariant.price
      ? representativeVariant.discountPrice
      : representativeVariant.price
    : 0;

  const priceRangeMax = Math.max(5000, Math.ceil(maxAvailablePrice / 500) * 500);

  const page = getValidPage(searchParams.get("page"));

  const filters: ProductFilters = {
    search: search || undefined,
    category,
    brand,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    discount,
    condition,
    sort,
    page,
  };

  const { data, isLoading, isError, refetch } = useGetFilteredProductsQuery(filters);

  const products = data?.data ?? [];
  const pagination = data?.pagination;
  const campaignBadges = useProductCampaignBadges(products);
  const updateUrl = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    const query = params.toString();

    router.push(query ? `/shop?${query}` : "/shop");
  };

  const handleSearch = (value: string) => {
    updateUrl({
      search: value || null,
      page: null,
    });
  };

  const handleSortChange = (nextSort: ProductSort) => {
    updateUrl({
      sort: nextSort === "featured" ? null : nextSort,
      page: null,
    });
  };

  const handleFilterChange = (
    key: keyof ProductFilters,
    value: string | number | boolean | undefined
  ) => {
    let urlValue: string | null = null;

    if (value !== undefined) {
      urlValue = String(value);
    }

    updateUrl({
      [key]: urlValue,
      page: null,
    });
  };

  const handleClearFilters = () => {
    const params = new URLSearchParams(searchParams.toString());

    [
      "category",
      "brand",
      "minPrice",
      "maxPrice",
      "minRating",
      "inStock",
      "discount",
      "condition",
      "page",
    ].forEach((key) => {
      params.delete(key);
    });

    const query = params.toString();

    router.push(query ? `/shop?${query}` : "/shop");
  };

  const handlePageChange = (nextPage: number) => {
    updateUrl({
      page: nextPage === 1 ? null : String(nextPage),
    });
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <CatalogHeader />

      <div className="mt-6">
        <BannerSection placement="shop" />
      </div>

      <section className="mt-10">
        <div className="mb-6">
          <CatalogSearch value={search} onSearch={handleSearch} />
        </div>

        {!isLoading && !isError && (
          <CatalogToolbar
            totalProducts={pagination?.total ?? products.length}
            sort={sort}
            onSortChange={handleSortChange}
          />
        )}

        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <CatalogFilters
            filters={filters}
            categories={categories}
            brands={brands}
            priceRangeMax={priceRangeMax}
            onFilterChange={handleFilterChange}
            onClear={handleClearFilters}
          />

          <div>
            {isLoading && <ProductGridSkeleton count={8} />}

            {!isLoading && isError && <CatalogError onRetry={refetch} />}

            {!isLoading && !isError && products.length === 0 && <CatalogEmpty />}

            {!isLoading && !isError && products.length > 0 && (
              <>
                <ProductGrid products={products} campaignBadges={campaignBadges} />

                {pagination && (
                  <CatalogPagination
                    page={pagination.page}
                    totalPages={pagination.totalPages}
                    hasNextPage={pagination.hasNextPage}
                    hasPrevPage={pagination.hasPrevPage}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
