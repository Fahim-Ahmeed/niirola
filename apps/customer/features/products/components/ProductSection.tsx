import type { ReactNode } from "react";
import useProductCampaignBadges from "@/features/banners/hooks/useProductCampaignBadges";
import type { Product } from "@/features/products/types/product.types";
import ProductGrid from "./ProductGrid";
import ProductGridSkeleton from "./ProductGridSkeleton";
interface ProductSectionProps {
  eyebrow?: string;
  title: string;
  products: Product[];
  isLoading?: boolean;
  isError?: boolean;
  loadingCount?: number;
  emptyMessage?: string;
  children?: ReactNode;
  showHeader?: boolean;
  /** * Controls whether ProductSection adds its own * horizontal container and vertical spacing. * * Default: true * * Set to false when the parent component already * provides the required container/padding. */ containerized?: boolean;
}
export default function ProductSection({
  eyebrow,
  title,
  products,
  isLoading = false,
  isError = false,
  loadingCount = 8,
  emptyMessage = "No products found.",
  children,
  showHeader = true,
  containerized = true,
}: ProductSectionProps) {
  const campaignBadges = useProductCampaignBadges(products);
  const content = (
    <>
      {" "}
      {/* Header */}{" "}
      {showHeader && (
        <div className="mb-6 text-center">
          {" "}
          {eyebrow && (
            <p className=" text-xs font-medium uppercase tracking-[0.2em] text-[#6F8075] ">
              {" "}
              {eyebrow}{" "}
            </p>
          )}{" "}
          <h2 className=" mt-2 font-['Plus_Jakarta_Sans'] text-2xl font-semibold text-[var(--color-text)] sm:text-3xl ">
            {" "}
            {title}{" "}
          </h2>{" "}
          {children}{" "}
        </div>
      )}{" "}
      {/* Loading */} {isLoading && <ProductGridSkeleton count={loadingCount} />} {/* Error */}{" "}
      {!isLoading && isError && (
        <div className="flex min-h-[200px] items-center justify-center">
          {" "}
          <p className="text-sm text-[#64766A]">Failed to load products.</p>{" "}
        </div>
      )}{" "}
      {/* Empty */}{" "}
      {!isLoading && !isError && products.length === 0 && (
        <div className="flex min-h-[200px] items-center justify-center">
          {" "}
          <p className="text-sm text-[#64766A]">{emptyMessage}</p>{" "}
        </div>
      )}{" "}
      {/* Products */}{" "}
      {!isLoading && !isError && products.length > 0 && (
        <ProductGrid products={products} campaignBadges={campaignBadges} />
      )}{" "}
    </>
  );
  if (!containerized) {
    return <>{content}</>;
  }
  return (
    <section className="px-4 py-10">
      {" "}
      <div className="mx-auto w-full max-w-7xl"> {content} </div>{" "}
    </section>
  );
}
