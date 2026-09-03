'use client';

import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProductPageHeaderProps {
  productCount: number;
}

export default function ProductPageHeader({ productCount }: ProductPageHeaderProps) {
  const router = useRouter();

  const handleCreateProduct = () => {
    router.push('/products/create');
  };

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Products</h1>

          <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-[#E8F1EC] px-2 py-1 text-xs font-semibold text-[#1F5C45]">
            {productCount}
          </span>
        </div>

        <p className="mt-1 text-sm text-[#6F8075]">
          Manage your product catalog, variants, pricing, stock, and availability.
        </p>
      </div>

      <button
        type="button"
        onClick={handleCreateProduct}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
      >
        <Plus size={17} strokeWidth={2} />
        Add Product
      </button>
    </header>
  );
}
