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
        grid-cols-2
        gap-x-3
        gap-y-6
        sm:grid-cols-3
        sm:gap-x-4
        sm:gap-y-8
        lg:grid-cols-4
        lg:gap-x-5
        lg:gap-y-8
      "
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="min-w-0">
          <ProductCardSkeleton />
        </div>
      ))}
    </div>
  );
}
