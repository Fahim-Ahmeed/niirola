"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { useGetRelatedProductsQuery } from "@/store/api/productsApi";

import ProductGrid from "./ProductGrid";

interface RelatedProductsProps {
  productId: string;
}

const MOBILE_PRODUCTS_PER_VIEW = 2;

export default function RelatedProducts({ productId }: RelatedProductsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data, isLoading, isError } = useGetRelatedProductsQuery(
    {
      productId,
      limit: 6,
    },
    {
      skip: !productId,
    }
  );

  const products = data?.data ?? [];

  const hasPrevious = currentIndex > 0;

  const hasNext = currentIndex + MOBILE_PRODUCTS_PER_VIEW < products.length;

  const visibleMobileProducts = products.slice(
    currentIndex,
    currentIndex + MOBILE_PRODUCTS_PER_VIEW
  );

  const handlePrevious = () => {
    if (!hasPrevious) {
      return;
    }

    setCurrentIndex((previous) => Math.max(previous - MOBILE_PRODUCTS_PER_VIEW, 0));
  };

  const handleNext = () => {
    if (!hasNext) {
      return;
    }

    setCurrentIndex((previous) =>
      Math.min(
        previous + MOBILE_PRODUCTS_PER_VIEW,
        Math.max(products.length - MOBILE_PRODUCTS_PER_VIEW, 0)
      )
    );
  };

  if (isError || (!isLoading && products.length === 0)) {
    return null;
  }

  return (
    <section className="min-w-0 border-t border-[#E8ECE8] pt-6">
      {/* =====================================================
          HEADER
          ===================================================== */}

      <div className="mb-5">
        <h2
          className="
    text-center
    font-['Plus_Jakarta_Sans']
    text-xl
    font-semibold
    leading-tight
    tracking-tight
    text-[var(--color-text)]
    sm:text-2xl
    lg:text-left
  "
        >
          Related Products
        </h2>
      </div>

      {/* =====================================================
          MOBILE / TABLET
          2 PRODUCTS + CENTER ARROWS
          ===================================================== */}

      <div className="lg:hidden">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="min-w-0">
                <div className="aspect-[4/5] animate-pulse rounded-xl bg-[#E8ECE8]" />

                <div className="mt-3 h-3 w-1/2 animate-pulse rounded bg-[#E8ECE8]" />

                <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-[#E8ECE8]" />

                <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-[#E8ECE8]" />
              </div>
            ))}
          </div>
        ) : (
          <div className="relative">
            <div className="grid grid-cols-2 gap-3">
              {visibleMobileProducts.map((product) => (
                <div key={product._id} className="min-w-0">
                  <ProductGrid
                    products={[product]}
                    mobileColumns={1}
                    tabletColumns={1}
                    desktopColumns={1}
                  />
                </div>
              ))}
            </div>

            {/* CENTER CAROUSEL CONTROLS */}

            {products.length > MOBILE_PRODUCTS_PER_VIEW && (
              <>
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={!hasPrevious}
                  aria-label="Previous related products"
                  className="
                    absolute
                    left-1/2
                    top-1/2
                    z-10
                    flex
                    h-8
                    w-8
                    -translate-x-[calc(50%+50%+6px)]
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-[#DDE3DE]
                    bg-white
                    text-[var(--color-text)]
                    shadow-[0_2px_8px_rgba(15,23,42,0.08)]
                    transition
                    hover:bg-[#F4F6F4]
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <ChevronLeft size={16} strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!hasNext}
                  aria-label="Next related products"
                  className="
                    absolute
                    right-1/2
                    top-1/2
                    z-10
                    flex
                    h-8
                    w-8
                    translate-x-[calc(50%+50%+6px)]
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-[#DDE3DE]
                    bg-white
                    text-[var(--color-text)]
                    shadow-[0_2px_8px_rgba(15,23,42,0.08)]
                    transition
                    hover:bg-[#F4F6F4]
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <ChevronRight size={16} strokeWidth={1.8} />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* =====================================================
          DESKTOP
          2-COLUMN GRID
          ===================================================== */}

      <div className="hidden lg:block">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="min-w-0">
                <div className="aspect-[4/5] animate-pulse rounded-xl bg-[#E8ECE8]" />

                <div className="mt-3 h-3 w-1/2 animate-pulse rounded bg-[#E8ECE8]" />

                <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-[#E8ECE8]" />

                <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-[#E8ECE8]" />
              </div>
            ))}
          </div>
        ) : (
          <ProductGrid products={products} mobileColumns={2} tabletColumns={2} desktopColumns={2} />
        )}
      </div>
    </section>
  );
}
