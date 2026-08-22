"use client";

import ProductCard from "./ProductCard";
import type { Product } from "@/features/products/types/product.types";

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <p className="text-sm text-[#64766A]">No products found.</p>
      </div>
    );
  }

  return (
    <div
      className="
        grid
        min-w-0
        grid-cols-1
        gap-4
        md:grid-cols-2
        md:gap-5
        lg:grid-cols-4
        lg:gap-6
      "
    >
      {products.map((product) => (
        <div key={product._id} className="min-w-0">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
