import Link from "next/link";

interface CategoryProductsEmptyProps {
  categoryName: string;
}

export default function CategoryProductsEmpty({ categoryName }: CategoryProductsEmptyProps) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-[#E5EAE7]
        bg-[var(--color-light)]
        px-6
        py-14
        text-center
      "
    >
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8A9990]">
        {categoryName}
      </p>

      <h2 className="mt-2 text-lg font-semibold text-[var(--color-text)]">
        No products available yet
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7A8A80]">
        We’re currently updating this collection. Please check back soon for new products.
      </p>

      <Link
        href="/categories"
        className="
          mt-6
          inline-flex
          rounded-lg
          bg-[var(--color-primary)]
          px-5
          py-2.5
          text-sm
          font-medium
          text-white
          transition
          hover:opacity-90
          focus:outline-none
          focus:ring-2
          focus:ring-[var(--color-primary)]
          focus:ring-offset-2
        "
      >
        Explore Other Categories
      </Link>
    </div>
  );
}
