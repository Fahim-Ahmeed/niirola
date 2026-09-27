interface CatalogPaginationProps {
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  onPageChange: (page: number) => void;
}

export default function CatalogPagination({
  page,
  totalPages,
  hasNextPage,
  hasPrevPage,
  onPageChange,
}: CatalogPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Product pagination">
      <button
        type="button"
        disabled={!hasPrevPage}
        onClick={() => onPageChange(page - 1)}
        className="
          rounded-lg
          border
          border-[#DCE4DF]
          bg-white
          px-4
          py-2
          text-sm
          font-medium
          text-[var(--color-text)]
          transition
          hover:bg-[#F4F7F5]
          disabled:cursor-not-allowed
          disabled:opacity-40
        "
      >
        Previous
      </button>

      <span
        className="
          rounded-lg
          bg-[var(--color-primary)]
          px-4
          py-2
          text-sm
          font-medium
          text-white
        "
        aria-current="page"
      >
        {page} / {totalPages}
      </span>

      <button
        type="button"
        disabled={!hasNextPage}
        onClick={() => onPageChange(page + 1)}
        className="
          rounded-lg
          border
          border-[#DCE4DF]
          bg-white
          px-4
          py-2
          text-sm
          font-medium
          text-[var(--color-text)]
          transition
          hover:bg-[#F4F7F5]
          disabled:cursor-not-allowed
          disabled:opacity-40
        "
      >
        Next
      </button>
    </nav>
  );
}
