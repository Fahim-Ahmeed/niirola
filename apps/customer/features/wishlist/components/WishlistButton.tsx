"use client";

import { Heart, Loader2 } from "lucide-react";
import { useState } from "react";

import { useWishlist } from "@/features/wishlist/hooks/useWishlist";

interface WishlistButtonProps {
  productId: string;
  variantId: string;
  className?: string;
}

export default function WishlistButton({
  productId,
  variantId,
  className = "",
}: WishlistButtonProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [isToggling, setIsToggling] = useState(false);

  const wishlisted = isWishlisted(variantId);

  const handleToggle = async () => {
    if (isToggling) return;

    try {
      setIsToggling(true);

      await toggleWishlist(productId, variantId);
    } catch (error: unknown) {
      console.error("FAILED TO TOGGLE WISHLIST:", error);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isToggling}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={wishlisted}
      className={className}
    >
      {isToggling ? (
        <Loader2 size={18} strokeWidth={1.7} className="animate-spin" />
      ) : (
        <Heart
          size={18}
          strokeWidth={1.7}
          className={wishlisted ? "fill-current text-[var(--color-primary)]" : ""}
        />
      )}
    </button>
  );
}
