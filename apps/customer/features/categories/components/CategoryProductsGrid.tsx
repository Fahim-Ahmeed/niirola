"use client";

import useProductCampaignBadges from "@/features/banners/hooks/useProductCampaignBadges";
import ProductGrid from "@/features/products/components/ProductGrid";
import type { Product } from "@/features/products/types/product.types";

interface CategoryProductsGridProps {
  products: Product[];
}

export default function CategoryProductsGrid({ products }: CategoryProductsGridProps) {
  const campaignBadges = useProductCampaignBadges(products);

  return (
    <section aria-label="Category products">
      <ProductGrid products={products} campaignBadges={campaignBadges} />
    </section>
  );
}
