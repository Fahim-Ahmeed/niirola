"use client";

import type { ReactNode } from "react";

import CatalogGrid from "./CatalogGrid";
import type { CatalogFilterType } from "@/features/catalog/types/catalog.types";
import { useCatalog } from "@/features/catalog/hooks/useCatalog";

interface CatalogSectionProps {
  eyebrow?: string;
  title: string;
  type?: CatalogFilterType;
  loadingCount?: number;
  emptyMessage?: string;
  children?: ReactNode;
}

export default function CatalogSection({
  eyebrow,
  title,
  type = "all",
  loadingCount = 8,
  emptyMessage = "No items found.",
  children,
}: CatalogSectionProps) {
  const { items, isLoading, isError } = useCatalog(type);

  return (
    <section className="px-4 py-10">
      <div className="mx-auto w-full max-w-7xl">
        {/* =================================================
            SECTION HEADER
        ================================================= */}

        <div className="mb-6 text-center">
          {eyebrow && (
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6F8075]">
              {eyebrow}
            </p>
          )}

          <h2 className="mt-2 font-['Plus_Jakarta_Sans'] text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
            {title}
          </h2>

          {children}
        </div>

        {/* =================================================
            LOADING
        ================================================= */}

        {isLoading && (
          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: loadingCount }).map((_, index) => (
              <div
                key={index}
                className="
                  aspect-[3/4]
                  animate-pulse
                  rounded-2xl
                  bg-[#F1F4F1]
                "
              />
            ))}
          </div>
        )}

        {/* =================================================
            ERROR
        ================================================= */}

        {!isLoading && isError && (
          <div className="flex min-h-[200px] items-center justify-center">
            <p className="text-sm text-[#64766A]">Failed to load catalog items.</p>
          </div>
        )}

        {/* =================================================
            EMPTY
        ================================================= */}

        {!isLoading && !isError && items.length === 0 && (
          <div className="flex min-h-[200px] items-center justify-center">
            <p className="text-sm text-[#64766A]">{emptyMessage}</p>
          </div>
        )}

        {/* =================================================
            CATALOG GRID
        ================================================= */}

        {!isLoading && !isError && items.length > 0 && <CatalogGrid items={items} />}
      </div>
    </section>
  );
}
