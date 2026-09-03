'use client';

import { ArrowLeft } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

import ProductDetails from '@/features/admin/products/components/ProductDetails';
import useProduct from '@/features/admin/products/hooks/useProduct';
import ProductLoadingState from '@/features/admin/products/components/ProductLoadingState';

export default function ProductDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const productId = params.id;

  const { product, isLoading, isError, refetch } = useProduct(productId);

  if (isLoading) {
    return (
      <main className="space-y-6">
        <div>
          <button
            type="button"
            onClick={() => router.push('/products')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
          >
            <ArrowLeft size={16} />
            Back to Products
          </button>
        </div>

        <ProductLoadingState />
      </main>
    );
  }

  if (isError || !product) {
    return (
      <main className="space-y-6">
        <button
          type="button"
          onClick={() => router.push('/products')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
        >
          <ArrowLeft size={16} />
          Back to Products
        </button>

        <section className="rounded-2xl border border-[#E4EAE6] bg-white px-6 py-12 text-center">
          <h2 className="text-lg font-bold text-[#164536]">Unable to load product</h2>

          <p className="mt-2 text-sm text-[#7A8981]">
            The product may not exist or could not be loaded.
          </p>

          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl bg-[#1F5C45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#164536]"
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={() => router.push('/products')}
              className="rounded-xl border border-[#DCE5DF] px-4 py-2 text-sm font-semibold text-[#43564B] hover:bg-[#F8FAF9]"
            >
              Back to Products
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <button
        type="button"
        onClick={() => router.push('/products')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
      >
        <ArrowLeft size={16} />
        Back to Products
      </button>

      <ProductDetails product={product} />
    </main>
  );
}
