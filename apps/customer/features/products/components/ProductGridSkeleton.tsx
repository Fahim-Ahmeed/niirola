import ProductCardSkeleton from "./ProductCardSkeleton";

interface ProductGridSkeletonProps {
  count?: number;
}

export default function ProductGridSkeleton({ count = 8 }: ProductGridSkeletonProps) {
  return (
    <div
      className="
        grid
        min-w-0
        grid-cols-1
        gap-4
        md:grid-cols-2
        md:gap-5
        lg:grid-cols-4
        lg:gap-6
      "
    >
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}
