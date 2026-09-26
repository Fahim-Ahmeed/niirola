
"use client";

import ProductCard from "@/features/products/components/ProductCard";
import BundleCard from "@/features/bundles/components/BundleCard";

import type { CatalogItem } from "@/features/catalog/types/catalog.types";

interface CatalogGridProps {
  items: CatalogItem[];
}

export default function CatalogGrid({ items }: CatalogGridProps) {
  if (items.length === 0) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <p className="text-sm text-[#64766A]">No items found.</p>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-4 lg:gap-6">
      {items.map((item) => (
        <div key={`${item.type}-${item.id}`} className="min-w-0">
          {item.type === "product" ? (
            <ProductCard product={item.product} />
          ) : (
            <BundleCard bundle={item.bundle} />
          )}
        </div>
      ))}
    </div>
  );
}

