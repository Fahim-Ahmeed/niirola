"use client";

import { Heart, Loader2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { useWishlist } from "@/features/wishlist/hooks/useWishlist";
import { useAuth } from "@/features/auth/context/AuthContext";

interface WishlistButtonProps {
  productId: string;
  className?: string;
}

export default function WishlistButton({ productId, className = "" }: WishlistButtonProps) {
  const router = useRouter();

  const { user, isLoading: isAuthLoading } = useAuth();

  const { isWishlisted, toggleWishlist } = useWishlist();

  const [isToggling, setIsToggling] = useState(false);

  const wishlisted = isWishlisted(productId);

  const handleToggle = async () => {
    if (isToggling || isAuthLoading) return;

    /*
     * ==========================================
     * AUTH CHECK
     * ==========================================
     */

    if (!user) {
      router.push("/login");
      return;
    }

    /*
     * ==========================================
     * TOGGLE WISHLIST
     * ==========================================
     */

    try {
      setIsToggling(true);

      await toggleWishlist(productId);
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
      disabled={isToggling || isAuthLoading}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={wishlisted}
      className={className}
    >
      {isToggling ? (
        <Loader2 size={18} strokeWidth={1.7} className="animate-spin" />
      ) : (
        <Heart size={18} strokeWidth={1.7} className={wishlisted ? "fill-current" : ""} />
      )}
    </button>
  );
}
