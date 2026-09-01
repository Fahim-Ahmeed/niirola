import { Plus } from 'lucide-react';

interface ProductPageHeaderProps {
  totalProducts: number;
  onAddProduct: () => void;
}

export default function ProductPageHeader({ totalProducts, onAddProduct }: ProductPageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Products</h1>

          <span className="rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-semibold text-[#1F5C45]">
            {totalProducts.toLocaleString('en-BD')}
          </span>
        </div>

        <p className="mt-1 text-sm text-[#6F8075]">
          Manage your product catalog, pricing, stock, and availability.
        </p>
      </div>

      <button
        type="button"
        onClick={onAddProduct}
        className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
      >
        <Plus size={18} strokeWidth={2} aria-hidden="true" />
        Add Product
      </button>
    </header>
  );
}
