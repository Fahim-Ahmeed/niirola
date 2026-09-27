import Link from "next/link";

interface CategoryBreadcrumbProps {
  categoryName: string;
}

export default function CategoryBreadcrumb({ categoryName }: CategoryBreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm">
      <Link
        href="/categories"
        className="
          font-medium
          text-[var(--color-primary)]
          transition
          hover:opacity-80
          focus:outline-none
          focus:ring-2
          focus:ring-[var(--color-primary)]
          focus:ring-offset-2
        "
      >
        Categories
      </Link>

      <span aria-hidden="true" className="text-[#A0AAA4]">
        /
      </span>

      <span className="text-[#7A8A80]">{categoryName}</span>
    </nav>
  );
}
