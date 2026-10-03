
import ProductCard from "./ProductCard";

import type { Product } from "@/features/products/types/product.types";

type GridColumns = 1 | 2 | 3 | 4;

export type ProductGridBadgeMode =
  | "default"
  | "best-seller"
  | "new"
  | "sale"
  | "low-stock";

export type ProductCampaignBadgeMap = Record<string, string>;

interface ProductGridProps {
  products: Product[];

  mobileColumns?: GridColumns;
  tabletColumns?: GridColumns;
  desktopColumns?: GridColumns;

  /**
   * Used by sections such as Best Sellers / New Arrivals.
   * No backend data is required.
   */
  badgeMode?: ProductGridBadgeMode;

  /**
   * Optional contextual campaign badges.
   *
   * Key   = product._id
   * Value = campaign label
   *
   * Example:
   * {
   *   "product-id": "PUJA SALE"
   * }
   */
  campaignBadges?: ProductCampaignBadgeMap;

  className?: string;
}

const mobileColumnClasses: Record<GridColumns, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

const tabletColumnClasses: Record<GridColumns, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
};

const desktopColumnClasses: Record<GridColumns, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

export default function ProductGrid({
  products,
  mobileColumns = 2,
  tabletColumns = 3,
  desktopColumns = 4,
  badgeMode = "default",
  campaignBadges = {},
  className = "",
}: ProductGridProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <div
      className={`
        grid
        min-w-0
        ${mobileColumnClasses[mobileColumns]}
        ${tabletColumnClasses[tabletColumns]}
        ${desktopColumnClasses[desktopColumns]}
        gap-x-3
        gap-y-6
        sm:gap-x-4
        sm:gap-y-8
        lg:gap-x-5
        lg:gap-y-8
        ${className}
      `}
    >
      {products.map((product) => (
        <div
          key={product._id}
          className="min-w-0"
        >
          <ProductCard
            product={product}
            badgeMode={badgeMode}
            campaignBadge={
              campaignBadges[product._id]
            }
          />
        </div>
      ))}
    </div>
  );
}

