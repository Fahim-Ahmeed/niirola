"use client";

import MoreFromBrand from "./MoreFromBrand";
import RelatedProducts from "./RelatedProducts";
import RecentlyViewed from "./RecentlyViewed";

interface ProductRecommendationsProps {
  productId: string;
  brandSlug?: string;
  brandName?: string;
}

export default function ProductRecommendations({
  productId,
  brandSlug,
  brandName,
}: ProductRecommendationsProps) {
  return (
    <section className="mt-12 grid min-w-0 grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
      <div className="min-w-0">
        <RelatedProducts productId={productId} />
      </div>

      <div className="min-w-0">
        <MoreFromBrand productId={productId} brandSlug={brandSlug} brandName={brandName} />
      </div>

      <div className="col-span-2 min-w-0 lg:col-span-1">
        <RecentlyViewed productId={productId} />
      </div>
    </section>
  );
}
