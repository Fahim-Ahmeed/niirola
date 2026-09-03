import { PackageSearch } from 'lucide-react';

interface ProductEmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function ProductEmptyState({
  title = 'No products found',
  description = 'There are no products matching the current filter.',
  actionLabel = 'Add Product',
  onAction,
}: ProductEmptyStateProps) {
  return (
    <section
      aria-label="No products"
      className="rounded-2xl border border-[#E1E7E2] bg-white px-6 py-14 text-center shadow-sm"
    >
      <div
        aria-hidden="true"
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F1EC] text-[#1F5C45]"
      >
        <PackageSearch size={24} strokeWidth={1.8} />
      </div>

      <h2 className="mt-4 text-base font-semibold text-[#164536]">{title}</h2>

      <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-[#6F8075]">{description}</p>

      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-xl bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
        >
          {actionLabel}
        </button>
      )}
    </section>
  );
}
