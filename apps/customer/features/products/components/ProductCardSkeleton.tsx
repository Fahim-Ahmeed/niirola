export default function ProductCardSkeleton() {
  return (
    <article
      className="
        w-full
        overflow-hidden
        rounded-2xl
        border
        border-[#E8ECE8]
        bg-white
      "
    >
      {/* Image */}
      <div className="aspect-square animate-pulse rounded-2xl bg-[var(--color-background)]" />

      {/* Product Information */}
      <div className="flex flex-col items-center px-3 pb-4 pt-4">
        {/* Brand */}
        <div className="h-3 w-20 animate-pulse rounded bg-[#E6EBE7]" />

        {/* Product Name */}
        <div className="mt-3 h-4 w-36 animate-pulse rounded bg-[#E6EBE7]" />
        <div className="mt-2 h-4 w-28 animate-pulse rounded bg-[#E6EBE7]" />

        {/* Rating */}
        <div className="mt-3 h-3 w-20 animate-pulse rounded bg-[#E6EBE7]" />

        {/* Price */}
        <div className="mt-3 h-4 w-24 animate-pulse rounded bg-[#E6EBE7]" />

        {/* Attribute */}
        <div className="mt-3 h-3 w-14 animate-pulse rounded bg-[#E6EBE7]" />

        {/* Add to Cart */}
        <div className="mt-4 h-11 w-full animate-pulse rounded-xl bg-[#E6EBE7]" />
      </div>
    </article>
  );
}
