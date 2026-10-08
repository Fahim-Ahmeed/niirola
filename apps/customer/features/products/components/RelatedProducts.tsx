"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { useGetRelatedProductsQuery } from "@/store/api/productsApi";

import ProductGrid from "./ProductGrid";

interface RelatedProductsProps {
  productId: string;
}

const MOBILE_PRODUCTS_PER_VIEW = 2;

export default function RelatedProducts({ productId }: RelatedProductsProps) {
  const router = useRouter();

  const sectionRef = useRef<HTMLElement | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [shouldAnimateNext, setShouldAnimateNext] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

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

  const isAtEnd = products.length > MOBILE_PRODUCTS_PER_VIEW && !hasNext;

  const visibleMobileProducts = products.slice(
    currentIndex,
    currentIndex + MOBILE_PRODUCTS_PER_VIEW
  );

  /*
   * =====================================================
   * ATTENTION ANIMATION
   * =====================================================
   *
   * Runs once when the section enters the viewport.
   * Stops permanently after user interaction.
   */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section || hasInteracted || products.length <= MOBILE_PRODUCTS_PER_VIEW) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        setShouldAnimateNext(true);

        window.setTimeout(() => {
          setShouldAnimateNext(false);
        }, 1800);

        observer.disconnect();
      },
      {
        threshold: 0.25,
      }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, [hasInteracted, products.length]);

  /*
   * =====================================================
   * PREVIOUS
   * =====================================================
   */

  const handlePrevious = () => {
    setHasInteracted(true);
    setShouldAnimateNext(false);

    if (!hasPrevious) {
      return;
    }

    setCurrentIndex((previous) => Math.max(previous - MOBILE_PRODUCTS_PER_VIEW, 0));
  };

  /*
   * =====================================================
   * NEXT
   * =====================================================
   */

  const handleNext = () => {
    setHasInteracted(true);
    setShouldAnimateNext(false);

    if (hasNext) {
      setCurrentIndex((previous) =>
        Math.min(
          previous + MOBILE_PRODUCTS_PER_VIEW,
          Math.max(products.length - MOBILE_PRODUCTS_PER_VIEW, 0)
        )
      );

      return;
    }

    /*
     * -----------------------------------------------------
     * LAST SLIDE → DISCOVERY
     * -----------------------------------------------------
     *
     * Once the customer reaches the end of related
     * products, take them to the relevant category.
     */

    if (isAtEnd) {
      const categorySlug = products[0]?.categories?.[0]?.slug;

      if (categorySlug) {
        router.push(`/categories/${categorySlug}`);
      } else {
        router.push("/shop");
      }
    }
  };

  if (isError || (!isLoading && products.length === 0)) {
    return null;
  }

  return (
    <section ref={sectionRef} className="min-w-0 max-w-full border-t border-[#E8ECE8] pt-6">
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
          2 PRODUCTS + OUTER EDGE ARROWS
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
          <div className="relative min-w-0 max-w-full">
            <div className="grid min-w-0 max-w-full grid-cols-2 gap-3">
              {visibleMobileProducts.map((product) => (
                <div key={product._id} className="min-w-0 max-w-full">
                  <ProductGrid
                    products={[product]}
                    mobileColumns={1}
                    tabletColumns={1}
                    desktopColumns={1}
                  />
                </div>
              ))}
            </div>

            {/* =================================================
                PREVIOUS
                ================================================= */}

            {products.length > MOBILE_PRODUCTS_PER_VIEW && (
              <>
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={!hasPrevious}
                  aria-label="Previous related products"
                  className="
                    absolute
                    left-0
                    top-1/2
                    z-10
                    flex
                    h-8
                    w-8
                    -translate-x-1/2
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-[#DDE3DE]
                    bg-white
                    text-[var(--color-text)]
                    shadow-[0_2px_8px_rgba(15,23,42,0.08)]
                    transition-all
                    duration-200
                    hover:bg-[#F4F6F4]
                    hover:shadow-[0_4px_12px_rgba(15,23,42,0.12)]
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <ChevronLeft size={16} strokeWidth={1.8} />
                </button>

                {/* =================================================
                    NEXT
                    ================================================= */}

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={isAtEnd ? "View more related products" : "Next related products"}
                  className={`
                    absolute
                    right-0
                    top-1/2
                    z-10
                    flex
                    h-8
                    w-8
                    translate-x-1/2
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-[#DDE3DE]
                    bg-white
                    text-[var(--color-text)]
                    shadow-[0_2px_8px_rgba(15,23,42,0.08)]
                    transition-all
                    duration-200
                    hover:bg-[#F4F6F4]
                    hover:shadow-[0_4px_12px_rgba(15,23,42,0.12)]
                    ${shouldAnimateNext ? "related-carousel-next-attention" : ""}
                  `}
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
