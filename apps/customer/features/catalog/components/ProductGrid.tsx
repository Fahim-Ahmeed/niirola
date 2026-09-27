import ProductCard from "@/features/products/components/ProductCard";
import type { Product } from "@/features/products/types/product.types";

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  return (
    <div
      className="
        grid
        grid-cols-2
        gap-x-4
        gap-y-8
        sm:grid-cols-3
        lg:grid-cols-4
      "
    >
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
