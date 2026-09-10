'use client';

interface MediaPaginationProps {
  page: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
  onPageChange?: (page: number) => void;
}

export default function MediaPagination({
  page,
  totalPages,
  onPrevious,
  onNext,
  onPageChange,
}: MediaPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i += 1) {
        pages.push(i);
      }

      return pages;
    }

    pages.push(1);

    if (page > 4) {
      pages.push('ellipsis');
    }

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }

    if (page < totalPages - 3) {
      pages.push('ellipsis');
    }

    pages.push(totalPages);

    return pages;
  };

  return (
    <nav aria-label="Media pagination" className="flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={onPrevious}
        disabled={page <= 1}
        className="rounded-lg border border-[#DCE7E1] bg-white px-3 py-2 text-sm font-medium text-[#263A31] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Previous
      </button>

      <div className="flex items-center gap-1">
        {getPageNumbers().map((item, index) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${index}`} className="px-2 text-sm text-[#6F8075]">
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange?.(item)}
              aria-current={item === page ? 'page' : undefined}
              className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                item === page
                  ? 'bg-[#1F5C45] text-white'
                  : 'border border-[#DCE7E1] bg-white text-[#263A31] hover:bg-[#E8F1EC]'
              }`}
            >
              {item}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={page >= totalPages}
        className="rounded-lg border border-[#DCE7E1] bg-white px-3 py-2 text-sm font-medium text-[#263A31] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  );
}
