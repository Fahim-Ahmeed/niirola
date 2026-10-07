"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import useProductCampaignBadges from "@/features/banners/hooks/useProductCampaignBadges";
import { useGetFilteredProductsQuery } from "@/store/api/productsApi";

import ProductCard from "./ProductCard";

interface MoreFromBrandProps {
  productId: string;
  brandSlug?: string;
  brandName?: string;
}

const PRODUCTS_PER_VIEW = 2;

export default function MoreFromBrand({ productId, brandSlug, brandName }: MoreFromBrandProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data, isLoading, isError } = useGetFilteredProductsQuery(
    {
      brand: brandSlug,
      limit: 7,
    },
    {
      skip: !brandSlug,
    }
  );

  const products = (data?.data ?? []).filter((product) => product._id !== productId).slice(0, 6);

  const campaignBadges = useProductCampaignBadges(products);

  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex + PRODUCTS_PER_VIEW < products.length;

  const visibleProducts = products.slice(currentIndex, currentIndex + PRODUCTS_PER_VIEW);

  const handlePrevious = () => {
    if (!hasPrevious) {
      return;
    }

    setCurrentIndex((previous) => Math.max(previous - PRODUCTS_PER_VIEW, 0));
  };

  const handleNext = () => {
    if (!hasNext) {
      return;
    }

    setCurrentIndex((previous) =>
      Math.min(previous + PRODUCTS_PER_VIEW, Math.max(products.length - PRODUCTS_PER_VIEW, 0))
    );
  };

  if (!brandSlug || isError || (!isLoading && products.length === 0)) {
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
    min-w-0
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
          More from {brandName || "this brand"}
        </h2>
      </div>

      {/* =====================================================
          PRODUCTS + CENTERED CAROUSEL CONTROLS
          ===================================================== */}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="min-w-0">
              <div className="aspect-[4/5] animate-pulse rounded-xl bg-[#E8ECE8]" />

              <div className="mt-3 h-3 w-1/3 animate-pulse rounded bg-[#E8ECE8]" />

              <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-[#E8ECE8]" />

              <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-[#E8ECE8]" />
            </div>
          ))}
        </div>
      ) : (
        <div className="relative">
          <div className="grid grid-cols-2 gap-3">
            {visibleProducts.map((product) => (
              <div key={product._id} className="min-w-0">
                <ProductCard product={product} campaignBadge={campaignBadges[product._id]} />
              </div>
            ))}
          </div>

          {products.length > PRODUCTS_PER_VIEW && (
            <>
              {/* PREVIOUS */}

              <button
                type="button"
                onClick={handlePrevious}
                disabled={!hasPrevious}
                aria-label="Previous brand products"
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
                  transition
                  hover:bg-[#F4F6F4]
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                <ChevronLeft size={16} strokeWidth={1.8} />
              </button>

              {/* NEXT */}

              <button
                type="button"
                onClick={handleNext}
                disabled={!hasNext}
                aria-label="Next brand products"
                className="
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
    </section>
  );
}
