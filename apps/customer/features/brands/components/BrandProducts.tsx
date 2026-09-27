"use client";

import Link from "next/link";

import CatalogPagination from "@/features/catalog/components/CatalogPagination";
import ProductCard from "@/features/products/components/ProductCard";
import type { Product } from "@/features/products/types/product.types";
import type { ProductPagination } from "@/features/products/types/product.types";

interface BrandProductsProps {
  brandName: string;
  products: Product[];
  pagination?: ProductPagination;
  isLoading: boolean;
  isError: boolean;
  onPageChange?: (page: number) => void;
}

export default function BrandProducts({
  brandName,
  products,
  pagination,
  isLoading,
  isError,
  onPageChange,
}: BrandProductsProps) {
  return (
    <section className="mt-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--color-primary)]">Shop the collection</p>

          <h2 className="mt-1 text-xl font-semibold text-[var(--color-text)] sm:text-2xl">
            {brandName} Products
          </h2>
        </div>

        {!isLoading && !isError && pagination && (
          <span className="text-sm text-[#7A8A80]">
            {pagination.total} {pagination.total === 1 ? "product" : "products"}
          </span>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div
          className="
            grid
            grid-cols-2
            gap-x-3
            gap-y-6
            sm:grid-cols-3
            sm:gap-x-5
            lg:grid-cols-4
            xl:grid-cols-5
          "
          role="status"
          aria-live="polite"
          aria-label="Loading brand products"
        >
          {Array.from({ length: 10 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="aspect-[4/5] rounded-2xl bg-[var(--color-accent)]" />

              <div className="mt-3 h-4 w-3/4 rounded bg-[var(--color-accent)]" />

              <div className="mt-2 h-4 w-1/2 rounded bg-[var(--color-accent)]" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div
          className="
            rounded-2xl
            border
            border-[#E5EAE7]
            bg-white
            px-6
            py-12
            text-center
          "
        >
          <h3 className="text-lg font-semibold text-[var(--color-text)]">
            Products couldn’t be loaded
          </h3>

          <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
            We couldn’t load products from this brand right now. Please try again later.
          </p>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && products.length === 0 && (
        <div
          className="
            rounded-2xl
            border
            border-[#E5EAE7]
            bg-white
            px-6
            py-12
            text-center
          "
        >
          <h3 className="text-lg font-semibold text-[var(--color-text)]">
            No products available yet
          </h3>

          <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
            There are currently no available products from {brandName}.
          </p>

          <Link
            href="/brands"
            className="
              mt-5
              inline-flex
              rounded-lg
              bg-[var(--color-button)]
              px-5
              py-2.5
              text-sm
              font-medium
              text-white
              transition
              hover:opacity-90
              focus:outline-none
              focus:ring-2
              focus:ring-[var(--color-primary)]
              focus:ring-offset-2
            "
          >
            Explore Other Brands
          </Link>
        </div>
      )}

      {/* Products */}
      {!isLoading && !isError && products.length > 0 && (
        <>
          <div
            className="
              grid
              grid-cols-2
              gap-x-3
              gap-y-8
              sm:grid-cols-3
              sm:gap-x-5
              lg:grid-cols-4
              xl:grid-cols-5
            "
          >
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {pagination && onPageChange && (
            <CatalogPagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              hasNextPage={pagination.hasNextPage}
              hasPrevPage={pagination.hasPrevPage}
              onPageChange={onPageChange}
            />
          )}
        </>
      )}
    </section>
  );
}
