interface CategoryProductsHeaderProps {
  categoryName: string;
  productCount: number;
}

export default function CategoryProductsHeader({
  categoryName,
  productCount,
}: CategoryProductsHeaderProps) {
  return (
    <div
      className="
        mb-6
        flex
        items-end
        justify-between
        gap-4
        border-b
        pb-4
        sm:mb-7
      "
      style={{
        borderColor: "#E5EAE7",
      }}
    >
      <div className="min-w-0">
        <p
          className="
            text-xs
            font-semibold
            uppercase
            tracking-[0.14em]
          "
          style={{
            color: "var(--color-primary)",
          }}
        >
          Collection
        </p>

        <h2
          className="
            mt-1
            truncate
            text-lg
            font-semibold
            leading-7
            tracking-tight
            sm:text-xl
          "
          style={{
            color: "var(--color-text)",
          }}
        >
          {categoryName} Collection
        </h2>
      </div>

      <span
        className="
          shrink-0
          whitespace-nowrap
          text-xs
          font-medium
          sm:text-sm
        "
        style={{
          color: "#7A8A80",
        }}
      >
        {productCount} {productCount === 1 ? "product" : "products"}
      </span>
    </div>
  );
}
