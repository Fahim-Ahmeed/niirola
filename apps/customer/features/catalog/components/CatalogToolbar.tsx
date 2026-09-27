import type { ProductSort } from "@/store/api/productsApi";

interface CatalogToolbarProps {
  totalProducts?: number;
  sort: ProductSort;
  onSortChange: (sort: ProductSort) => void;
}

export default function CatalogToolbar({
  totalProducts = 0,
  sort,
  onSortChange,
}: CatalogToolbarProps) {
  return (
    <div
      className="
        mb-6
        flex
        items-center
        justify-between
        gap-3
        border-b
        border-[#E5EAE7]
        pb-4
        sm:pb-5
      "
    >
      {/* Product Count */}
      <p className="text-sm text-[#6F7D75]">
        {totalProducts} {totalProducts === 1 ? "product" : "products"}
      </p>

      {/* Sort */}
      <div className="flex items-center gap-2 sm:gap-3">
        <label
          htmlFor="catalog-sort"
          className="
            hidden
            text-sm
            font-medium
            text-[var(--color-text)]
            sm:block
          "
        >
          Sort by
        </label>

        <select
          id="catalog-sort"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as ProductSort)}
          className="
            max-w-[170px]
            rounded-lg
            border
            border-[#DCE4DF]
            bg-white
            px-3
            py-2
            text-sm
            text-[var(--color-text)]
            outline-none
            transition
            focus:border-[var(--color-primary)]
            focus:ring-2
            focus:ring-[var(--color-primary)]
            focus:ring-opacity-20
            sm:max-w-none
          "
        >
          <option value="featured">Featured</option>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
          <option value="best_selling">Best Selling</option>
        </select>
      </div>
    </div>
  );
}
