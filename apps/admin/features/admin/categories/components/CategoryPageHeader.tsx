import { Plus } from 'lucide-react';

interface CategoryPageHeaderProps {
  totalCategories: number;
  onAddCategory: () => void;
}

export default function CategoryPageHeader({
  totalCategories,
  onAddCategory,
}: CategoryPageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Categories</h1>

          <span className="rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-semibold text-[#1F5C45]">
            {totalCategories.toLocaleString('en-BD')}
          </span>
        </div>

        <p className="mt-1 text-sm text-[#6F8075]">
          Manage your product categories and their availability.
        </p>
      </div>

      <button
        type="button"
        onClick={onAddCategory}
        className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
      >
        <Plus size={18} strokeWidth={2} aria-hidden="true" />
        Add Category
      </button>
    </header>
  );
}
