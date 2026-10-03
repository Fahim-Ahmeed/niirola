
"use client";

import BrandCard from "@/features/brands/components/BrandCard";
import type { Brand } from "@/features/brands/types/brand.types";

import BundleCard from "@/features/bundles/components/BundleCard";
import type { Bundle } from "@/features/bundles/types/bundle.types";

import CategoryCard from "@/features/categories/components/CategoryCard";
import type { Category } from "@/features/categories/types/category.types";

import { useGetBannerBySlugQuery } from "@/features/banners/api/bannerApi";
import { buildProductCampaignBadgeMap } from "@/features/banners/utils/productCampaignBadge";

import ProductGrid from "@/features/products/components/ProductGrid";
import type { Product } from "@/features/products/types/product.types";

interface CollectionBanner {
  _id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;

  linkType?:
    | "product"
    | "products"
    | "bundle"
    | "bundles"
    | "category"
    | "categories"
    | "brand"
    | "brands"
    | "custom"
    | null;

  products?: Product[];
  bundles?: Bundle[];
  categories?: Category[];
  brands?: Brand[];
}

interface CollectionPageContentProps {
  slug: string;
  initialBanner: CollectionBanner;
}

export default function CollectionPageContent({
  slug,
  initialBanner,
}: CollectionPageContentProps) {
  const { data, isLoading, isError } =
    useGetBannerBySlugQuery(slug, {
      skip: true,
    });

  const banner = data?.data ?? initialBanner;

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (isLoading) {
    return (
      <section className="container mx-auto px-4 py-10">
        <div className="mb-8 space-y-3">
          <div className="h-9 w-56 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-80 animate-pulse rounded bg-gray-200" />
        </div>

        <div
          className="
            grid
            grid-cols-2
            gap-x-4
            gap-y-8
            sm:grid-cols-3
            lg:grid-cols-4
          "
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[3/4] animate-pulse rounded-lg bg-gray-200"
            />
          ))}
        </div>
      </section>
    );
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   *
   * Server-side page validation already handles invalid
   * collections with notFound().
   *
   * This state is only a client-side fallback.
   */

  if (isError || !banner) {
    return (
      <section className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-2xl font-semibold">
            Collection unavailable
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            We couldn&apos;t load this collection right now.
            Please try again later.
          </p>
        </div>
      </section>
    );
  }

  /*
   * ============================================================
   * PRODUCTS
   * ============================================================
   */

  const collectionProducts =
    banner.linkType === "products"
      ? banner.products ?? []
      : [];

  /*
   * Build contextual campaign badges only for the products
   * belonging to this collection banner.
   *
   * Example:
   * banner.title = "PUJA SALE"
   *
   * Result:
   * {
   *   "product-id-1": "PUJA SALE",
   *   "product-id-2": "PUJA SALE",
   * }
   */
  const campaignBadges =
    collectionProducts.length > 0
      ? buildProductCampaignBadgeMap(
          collectionProducts,
          [banner],
        )
      : {};

  const hasItems =
    (banner.linkType === "products" &&
      Boolean(banner.products?.length)) ||
    (banner.linkType === "bundles" &&
      Boolean(banner.bundles?.length)) ||
    (banner.linkType === "categories" &&
      Boolean(banner.categories?.length)) ||
    (banner.linkType === "brands" &&
      Boolean(banner.brands?.length));

  return (
    <section className="container mx-auto px-4 py-10">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          {banner.title}
        </h1>

        {banner.subtitle && (
          <p className="mt-2 text-sm text-gray-600">
            {banner.subtitle}
          </p>
        )}

        {banner.description && (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">
            {banner.description}
          </p>
        )}
      </header>

      {/* =====================================================
          PRODUCTS
      ===================================================== */}

      {banner.linkType === "products" &&
        banner.products &&
        banner.products.length > 0 && (
          <ProductGrid
            products={banner.products}
            campaignBadges={campaignBadges}
          />
        )}

      {/* =====================================================
          BUNDLES
      ===================================================== */}

      {banner.linkType === "bundles" &&
        banner.bundles &&
        banner.bundles.length > 0 && (
          <div
            className="
              grid
              grid-cols-2
              gap-x-4
              gap-y-8
              sm:grid-cols-3
              lg:grid-cols-4
            "
          >
            {banner.bundles.map((bundle) => (
              <BundleCard
                key={bundle._id}
                bundle={bundle}
              />
            ))}
          </div>
        )}

      {/* =====================================================
          CATEGORIES
      ===================================================== */}

      {banner.linkType === "categories" &&
        banner.categories &&
        banner.categories.length > 0 && (
          <div
            className="
              grid
              grid-cols-2
              gap-4
              sm:grid-cols-3
              lg:grid-cols-4
            "
          >
            {banner.categories.map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
              />
            ))}
          </div>
        )}

      {/* =====================================================
          BRANDS
      ===================================================== */}

      {banner.linkType === "brands" &&
        banner.brands &&
        banner.brands.length > 0 && (
          <div
            className="
              grid
              grid-cols-2
              gap-4
              sm:grid-cols-3
              lg:grid-cols-4
            "
          >
            {banner.brands.map((brand) => (
              <BrandCard
                key={brand._id}
                brand={brand}
              />
            ))}
          </div>
        )}

      {/* =====================================================
          EMPTY COLLECTION
      ===================================================== */}

      {!hasItems && (
        <div className="py-16 text-center">
          <h2 className="text-lg font-medium">
            No items available
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            This collection doesn&apos;t have any available
            items right now.
          </p>
        </div>
      )}
    </section>
  );
}
