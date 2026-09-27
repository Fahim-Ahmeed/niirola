import ProductCard from "@/features/products/components/ProductCard";
import type { Product } from "@/features/products/types/product.types";

interface CategoryProductsGridProps {
  products: Product[];
}

export default function CategoryProductsGrid({ products }: CategoryProductsGridProps) {
  return (
    <section aria-label="Category products">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
