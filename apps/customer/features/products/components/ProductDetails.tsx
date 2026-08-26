"use client";
import ProductQuantitySelector from "./ProductQuantitySelector";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductPurchaseActions from "./ProductPurchaseActions";
import ProductRating from "./ProductRating";
import ProductVariantSelector from "./ProductVariantSelector";
import ProductGallery from "./ProductGallery";
import { getProductPricing } from "@/utils/pricing";
import { useProductVariant } from "@/features/products/hooks/useProductVariant";
import { useCart } from "@/features/cart/hooks/useCart";
import { useAuth } from "@/features/auth/context/AuthContext";
import WishlistButton from "@/features/wishlist/components/WishlistButton";
import type { ProductDetails as ProductDetailsType } from "@/features/products/types/product.types";

interface ProductDetailsProps {
  product: ProductDetailsType;
}

export default function ProductDetails({ product }: ProductDetailsProps) {
  const router = useRouter();

  const { user, isLoading: isAuthLoading } = useAuth();

  const { variants, selectedVariant, selectedVariantId, selectAttribute } = useProductVariant(
    product.variants
  );

  const { addToCart, isAddingToCart } = useCart();

  const variant = selectedVariant;

  /*
   * =====================================================
   * QUANTITY
   * =====================================================
   */

  const [quantity, setQuantity] = useState(1);

  /*
   * Reset quantity when variant changes.
   */

  const handleVariantChange = (variantId: string) => {
    selectAttribute(variantId);
    setQuantity(1);
  };

  /*
   * =====================================================
   * PRICE
   * =====================================================
   */
  const { regularPrice, salePrice, hasDiscount, discountPercentage } = getProductPricing(variant);
  /*
   * =====================================================
   * STOCK
   * =====================================================
   */

  const stockQuantity = variant?.stockQuantity ?? 0;

  const isOutOfStock = !variant || stockQuantity <= 0;

  /*
   * =====================================================
   * QUANTITY HANDLERS
   * =====================================================
   */

  const decreaseQuantity = () => {
    setQuantity((currentQuantity) => Math.max(currentQuantity - 1, 1));
  };

  const increaseQuantity = () => {
    if (!variant) return;

    setQuantity((currentQuantity) => Math.min(currentQuantity + 1, stockQuantity));
  };

  /*
   * =====================================================
   * ADD TO CART
   * =====================================================
   */

  const handleAddToCart = async () => {
    if (!variant || isOutOfStock || isAddingToCart || isAuthLoading) {
      return;
    }

    /*
     * User must be logged in before adding to cart.
     */

    if (!user) {
      router.push("/login");
      return;
    }

    try {
      await addToCart({
        productId: product._id,
        variantId: variant._id,
        quantity,
      });
    } catch (error: unknown) {
      console.error("FAILED TO ADD TO CART:", error);
    }
  };

  /*
   * =====================================================
   * UI
   * =====================================================
   */
  const handleBuyNow = () => {
    if (!variant || isOutOfStock || isAuthLoading) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    const params = new URLSearchParams({
      productId: product._id,
      variantId: variant._id,
      quantity: quantity.toString(),
    });

    router.push(`/checkout?${params.toString()}`);
  };
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* =================================================
            PRODUCT GALLERY
        ================================================= */}

        <ProductGallery
          key={variant?._id ?? "product-images"}
          productImages={product.images}
          variantImages={variant?.images}
          productName={product.name}
        />

        {/* =================================================
            PRODUCT INFORMATION
        ================================================= */}

        <div className="flex min-w-0 flex-col">
          {/* BRAND */}

          {product.brand?.name && (
            <Link
              href={`/brands/${product.brand.slug}`}
              className="
                w-fit
                text-xs
                font-medium
                uppercase
                tracking-[0.18em]
                text-[#6F8075]
                transition-colors
                hover:text-[#2F6B4F]
              "
            >
              {product.brand.name}
            </Link>
          )}

          {/* PRODUCT NAME */}

          <h1
            className="
              mt-2
              font-['Plus_Jakarta_Sans']
              text-2xl
              font-semibold
              leading-tight
              text-[#1F2923]
              sm:text-3xl
            "
          >
            {product.name}
          </h1>

          {/* RATING */}

          <div className="mt-3">
            <div className="mt-3 flex items-center justify-between gap-4">
              <ProductRating
                rating={product.rating?.average ?? 0}
                reviewCount={product.rating?.count ?? 0}
              />

              <WishlistButton
                productId={product._id}
                className="
      flex
      h-10
      w-10
      shrink-0
      items-center
      justify-center
      rounded-full
      border
      border-[#E8ECE8]
      bg-white
      text-[#4A5B50]
      shadow-[0_2px_4px_rgba(15,23,42,0.06)]
      transition-all
      duration-200
      hover:scale-105
      hover:border-[#2F6B4F]
      hover:text-[#2F6B4F]
      hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
    "
              />
            </div>
          </div>

          {/* DESCRIPTION */}

          {product.description && (
            <p
              className="
                mt-5
                max-w-xl
                text-sm
                leading-6
                text-[#64766A]
              "
            >
              {product.description}
            </p>
          )}

          {/* PRICE */}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span
              className="
                text-2xl
                font-semibold
                text-[#2F6B4F]
              "
            >
              ৳{salePrice.toLocaleString("en-BD")}
            </span>

            {hasDiscount && (
              <span
                className="
                  text-sm
                  text-[#6F8075]
                  line-through
                "
              >
                ৳{regularPrice.toLocaleString("en-BD")}
              </span>
            )}

            {hasDiscount && (
              <span
                className="
                  rounded-md
                  bg-[#2F6B4F]
                  px-2.5
                  py-1
                  text-xs
                  font-semibold
                  text-white
                "
              >
                {discountPercentage}% OFF
              </span>
            )}
          </div>

          {/* VARIANT SELECTOR */}

          {variants.length > 0 && (
            <div className="mt-7">
              <ProductVariantSelector
                variants={variants}
                selectedVariantId={selectedVariantId}
                onSelect={handleVariantChange}
              />
            </div>
          )}

          {/* SELECTED VARIANT INFORMATION */}

          {variant && (
            <div className="mt-6 space-y-3 text-sm">
              {/* SKU */}

              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  border-b
                  border-[#E8ECE8]
                  pb-2
                "
              >
                <span className="text-[#6F8075]">SKU</span>

                <span className="text-right font-medium text-[#334139]">{variant.sku}</span>
              </div>

              {/* AVAILABILITY */}

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#6F8075]">Availability</span>

                <span
                  className={
                    stockQuantity > 0 ? "font-medium text-[#2E7D32]" : "font-medium text-[#D32F2F]"
                  }
                >
                  {stockQuantity > 0 ? `${stockQuantity} available` : "Out of stock"}
                </span>
              </div>
            </div>
          )}

          {/* QUANTITY */}

          {!isOutOfStock && (
            <ProductQuantitySelector
              quantity={quantity}
              stockQuantity={stockQuantity}
              disabled={isAddingToCart}
              onDecrease={decreaseQuantity}
              onIncrease={increaseQuantity}
            />
          )}

          {/* PURCHASE ACTIONS */}

          <ProductPurchaseActions
            isOutOfStock={isOutOfStock}
            isAuthLoading={isAuthLoading}
            isAddingToCart={isAddingToCart}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
          />

          {/* PURCHASE NOTE */}

          {!isOutOfStock && (
            <p className="mt-3 text-xs leading-5 text-[#7A8A80]">
              Buy Now takes you directly to checkout with your selected variant and quantity.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
