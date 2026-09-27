"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import BrandDetailsHeader from "@/features/brands/components/BrandDetailsHeader";
import BrandProducts from "@/features/brands/components/BrandProducts";
import BannerSection from "@/features/banners/components/BannerSection";
import { useGetBrandBySlugQuery } from "@/store/api/brandApi";
import { useGetFilteredProductsQuery } from "@/store/api/productsApi";

function getValidPage(value: string | null) {
  const page = Number(value);

  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export default function BrandDetailsPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();

  const slug = params.slug;
  const page = getValidPage(searchParams.get("page"));

  const {
    data: brand,
    isLoading: isBrandLoading,
    isError: isBrandError,
  } = useGetBrandBySlugQuery(slug);

  const {
    data: productsResponse,
    isLoading: isProductsLoading,
    isError: isProductsError,
  } = useGetFilteredProductsQuery(
    {
      brand: slug,
      page,
    },
    {
      skip: !slug,
    }
  );

  const products = productsResponse?.data ?? [];
  const pagination = productsResponse?.pagination;

  const handlePageChange = (nextPage: number) => {
    const params = new URLSearchParams(searchParams.toString());

    if (nextPage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(nextPage));
    }

    const query = params.toString();

    router.push(query ? `/brands/${slug}?${query}` : `/brands/${slug}`);
  };

  if (isBrandLoading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="animate-pulse" role="status" aria-live="polite" aria-label="Loading brand">
          <div className="mb-6 h-4 w-24 rounded bg-[var(--color-accent)]" />

          <div className="rounded-2xl border border-[#E5EAE7] bg-white p-5 sm:p-8">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="h-28 w-28 shrink-0 rounded-2xl bg-[var(--color-accent)] sm:h-36 sm:w-36" />

              <div className="w-full max-w-xl">
                <div className="h-4 w-32 rounded bg-[var(--color-accent)]" />

                <div className="mt-3 h-8 w-48 rounded bg-[var(--color-accent)]" />

                <div className="mt-4 h-4 w-full rounded bg-[var(--color-accent)]" />
                <div className="mt-2 h-4 w-3/4 rounded bg-[var(--color-accent)]" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (isBrandError || !brand) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold text-[var(--color-text)]">Brand unavailable</h1>

          <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
            This brand may no longer be available or the link may be incorrect.
          </p>

          <Link
            href="/brands"
            className="
              mt-6
              inline-flex
              rounded-lg
              bg-[var(--color-button)]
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
            Browse Brands
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <BrandDetailsHeader brand={brand} />

      <BannerSection placement="brand" brandSlug={brand.slug} />

      <BrandProducts
        brandName={brand.name}
        products={products}
        pagination={pagination}
        isLoading={isProductsLoading}
        isError={isProductsError}
        onPageChange={handlePageChange}
      />
    </main>
  );
}
