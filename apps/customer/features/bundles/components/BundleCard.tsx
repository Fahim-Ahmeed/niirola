"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import useBundleCampaignBadges from "@/features/banners/hooks/useBundleCampaignBadges";
import { useBundleCartAction } from "@/features/bundles/hooks/useBundleCartAction";
import type { Bundle } from "@/features/bundles/types/bundle.types";

interface BundleCardProps {
  bundle: Bundle;
}

export default function BundleCard({ bundle }: BundleCardProps) {
  const router = useRouter();

  const campaignBadges = useBundleCampaignBadges([bundle]);
  const campaignBadge = campaignBadges[bundle._id];

  const { handleAddToCart, isBundleInCart, isAddingToCart, isAuthLoading } = useBundleCartAction();

  /* =====================================================
     IMAGE
  ===================================================== */

  const primaryImage =
    bundle.images.find((image) => image.isPrimary)?.url ?? bundle.images[0]?.url ?? "";

  const imageAlt =
    bundle.images.find((image) => image.isPrimary)?.alt ?? bundle.images[0]?.alt ?? bundle.name;

  /* =====================================================
     PRICE
  ===================================================== */

  const hasDiscount = bundle.sellingPrice < bundle.regularPrice;

  const discountPercentage =
    bundle.regularPrice > 0 && hasDiscount
      ? Math.round(((bundle.regularPrice - bundle.sellingPrice) / bundle.regularPrice) * 100)
      : 0;

  /* =====================================================
     BUNDLE CONTENT
  ===================================================== */

  const itemCount = bundle.items.length;

  /* =====================================================
     STOCK
  ===================================================== */

  const availableQuantity = bundle.items.reduce<number | null>((available, item) => {
    const variant = item.productVariant;

    if (!variant || !variant.isActive || variant.stockQuantity <= 0) {
      return 0;
    }

    const bundleQuantity = Math.floor(variant.stockQuantity / item.quantity);

    if (available === null) {
      return bundleQuantity;
    }

    return Math.min(available, bundleQuantity);
  }, null);

  const isOutOfStock = !availableQuantity || availableQuantity <= 0;

  /* =====================================================
     CART STATE
  ===================================================== */

  const isInCart = isBundleInCart(bundle._id);

  /* =====================================================
     APPEARANCE
  ===================================================== */

  const appearance = bundle.appearance;

  const cardBackgroundColor = appearance?.cardBackgroundColor ?? "#FFFFFF";

  const cardBorderColor = appearance?.cardBorderColor ?? "#E8ECE8";

  const titleColor = appearance?.titleColor ?? "var(--color-text)";

  const descriptionColor = appearance?.descriptionColor ?? "#6F8075";

  const priceColor = appearance?.priceColor ?? "var(--color-primary)";

  const discountPriceColor = appearance?.discountPriceColor ?? "#8A968F";

  const buttonBackgroundColor = appearance?.buttonBackgroundColor ?? "var(--color-button)";

  const buttonTextColor = appearance?.buttonTextColor ?? "#FFFFFF";

  /* =====================================================
     CART ACTION
  ===================================================== */

  const handleCartAction = async () => {
    if (isOutOfStock) {
      return;
    }

    if (isInCart) {
      router.push("/cart");
      return;
    }

    await handleAddToCart({
      bundleId: bundle._id,
      quantity: 1,
    });
  };

  /* =====================================================
     UI
  ===================================================== */

  return (
    <article
      className="
        group
        w-full
        overflow-hidden
        rounded-2xl
        border
        transition-shadow
        duration-250
        hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
      "
      style={{
        backgroundColor: cardBackgroundColor,
        borderColor: cardBorderColor,
      }}
    >
      {/* =================================================
          BUNDLE IMAGE
      ================================================= */}

      <div
        className="
          relative
          aspect-square
          overflow-hidden
          rounded-2xl
          bg-[var(--color-background)]
        "
      >
        <Link href={`/bundles/${bundle.slug}`} className="relative block h-full w-full">
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={imageAlt}
              fill
              sizes="
                (max-width: 640px) 100vw,
                (max-width: 1024px) 50vw,
                25vw
              "
              className="
                object-cover
                transition-transform
                duration-500
                ease-out
                group-hover:scale-105
              "
            />
          ) : (
            <div
              className="
                flex
                h-full
                w-full
                items-center
                justify-center
                text-sm
              "
              style={{ color: descriptionColor }}
            >
              No image
            </div>
          )}
        </Link>

        {/* =================================================
            DISCOUNT BADGE
        ================================================= */}

        {hasDiscount && (
          <span
            className="
              absolute
              left-3
              top-3
              z-10
              rounded-full
              px-2.5
              py-1
              text-[11px]
              font-semibold
              text-white
              shadow-sm
            "
            style={{
              backgroundColor: "var(--color-primary)",
              color: "#FFFFFF",
            }}
          >
            {discountPercentage}% OFF
          </span>
        )}

        {/* =================================================
            CAMPAIGN / BUNDLE BADGE
        ================================================= */}

        {campaignBadge ? (
          <span
            className="
              absolute
              right-3
              top-3
              z-10
              max-w-[55%]
              truncate
              rounded-full
              px-2.5
              py-1
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.08em]
              text-white
              shadow-sm
            "
            style={{
              backgroundColor: "var(--color-secondary)",
              color: "#FFFFFF",
            }}
            title={campaignBadge}
          >
            {campaignBadge}
          </span>
        ) : (
          <span
            className="
              absolute
              right-3
              top-3
              z-10
              rounded-full
              px-2.5
              py-1
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.12em]
              text-white
              shadow-sm
            "
            style={{
              backgroundColor: "var(--color-primary)",
              color: "#FFFFFF",
            }}
          >
            Bundle
          </span>
        )}
      </div>

      {/* =================================================
          BUNDLE INFORMATION
      ================================================= */}

      <div
        className="
          flex
          flex-col
          items-center
          px-3
          pb-4
          pt-4
          text-center
        "
      >
        {/* =================================================
            BUNDLE NAME
        ================================================= */}

        <Link
          href={`/bundles/${bundle.slug}`}
          className="
            line-clamp-2
            min-h-[40px]
            text-sm
            font-medium
            leading-5
            transition-colors
            duration-200
            hover:opacity-80
          "
          style={{ color: titleColor }}
        >
          {bundle.name}
        </Link>

        {/* =================================================
            BUNDLE CONTENT COUNT
        ================================================= */}

        <p
          className="
            mt-2
            text-[11px]
            font-medium
            uppercase
            tracking-[0.14em]
          "
          style={{ color: descriptionColor }}
        >
          {itemCount} {itemCount === 1 ? "item" : "items"} included
        </p>

        {/* =================================================
            PRICE
        ================================================= */}

        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="text-base font-semibold" style={{ color: priceColor }}>
            ৳{bundle.sellingPrice.toLocaleString()}
          </span>

          {hasDiscount && (
            <span className="text-xs line-through" style={{ color: discountPriceColor }}>
              ৳{bundle.regularPrice.toLocaleString()}
            </span>
          )}
        </div>

        {/* =================================================
            AVAILABILITY
        ================================================= */}

        {isOutOfStock && (
          <p className="mt-2 text-xs font-medium" style={{ color: "#B9827D" }}>
            Out of Stock
          </p>
        )}

        {/* =================================================
            CART ACTION
        ================================================= */}

        <button
          type="button"
          disabled={isOutOfStock || isAuthLoading || (isAddingToCart && !isInCart)}
          onClick={handleCartAction}
          className="
            mt-4
            flex
            w-full
            cursor-pointer
            items-center
            justify-center
            gap-2
            rounded-xl
            border
            px-4
            py-3
            text-sm
            font-medium
            transition-all
            duration-250
            hover:opacity-90
            hover:shadow-[0_6px_12px_rgba(15,23,42,0.10)]
            disabled:cursor-not-allowed
            disabled:border-[#D4DCD6]
            disabled:bg-[#E6EBE7]
            disabled:text-[#6F8075]
            disabled:shadow-none
          "
          style={{
            borderColor: buttonBackgroundColor,
            backgroundColor: isInCart ? cardBackgroundColor : buttonBackgroundColor,
            color: isInCart ? buttonBackgroundColor : buttonTextColor,
          }}
        >
          {isOutOfStock
            ? "Out of Stock"
            : isAuthLoading
              ? "Checking..."
              : isAddingToCart
                ? "Adding..."
                : isInCart
                  ? "✓ In Cart · View Cart"
                  : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
