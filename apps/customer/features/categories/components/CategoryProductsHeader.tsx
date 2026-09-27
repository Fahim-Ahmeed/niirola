interface CategoryProductsHeaderProps {
  categoryName: string;
  productCount: number;
}

export default function CategoryProductsHeader({
  categoryName,
  productCount,
}: CategoryProductsHeaderProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8A9990]">Collection</p>

        <h2 className="mt-1 text-lg font-semibold text-[var(--color-text)] sm:text-xl">
          {categoryName} Collection
        </h2>
      </div>

      <span className="shrink-0 text-sm text-[#7A8A80]">
        {productCount} {productCount === 1 ? "product" : "products"}
      </span>
    </div>
  );
}
