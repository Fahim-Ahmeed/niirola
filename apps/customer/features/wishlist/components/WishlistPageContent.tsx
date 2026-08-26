"use client";

import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/context/AuthContext";
import { useWishlist } from "@/features/wishlist/hooks/useWishlist";
import WishlistItem from "./WishlistItem";

export default function WishlistPageContent() {
  const {
    products,
    itemCount,
    removeFromWishlist,
    isLoading,
    isFetching,
    isRemovingFromWishlist,
    error,
  } = useWishlist();

  const router = useRouter();

  const { user, isLoading: isAuthLoading } = useAuth();

  /*
   * ==========================================
   * AUTH REDIRECT
   * ==========================================
   */

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.replace("/login");
    }
  }, [user, isAuthLoading, router]);

  /*
   * ==========================================
   * AUTH LOADING
   * ==========================================
   */

  if (isAuthLoading || !user) {
    return (
      <section className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4 py-10">
        <div className="text-sm text-[#7A8A80]">Loading...</div>
      </section>
    );
  }

  /*
   * ==========================================
   * LOADING
   * ==========================================
   */

  if (isLoading) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 w-40 rounded bg-[#EAE3DE]" />

          <div className="mt-8 rounded-2xl border border-[#E8ECE8] p-5 sm:p-6">
            <div className="h-28 rounded-xl bg-[#F1ECE8]" />

            <div className="mt-5 h-28 rounded-xl bg-[#F1ECE8]" />

            <div className="mt-5 h-28 rounded-xl bg-[#F1ECE8]" />
          </div>
        </div>
      </section>
    );
  }

  /*
   * ==========================================
   * ERROR
   * ==========================================
   */

  if (error) {
    return (
      <section className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4 py-10">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-[#1F2923]">Unable to load your wishlist</h1>

          <p className="mt-2 text-sm text-[#7A8A80]">
            Something went wrong while loading your wishlist.
          </p>

          <Link
            href="/"
            className="
              mt-5
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-[#2F6B4F]
              px-5
              py-3
              text-sm
              font-medium
              text-white
              transition-colors
              hover:bg-[#24543E]
            "
          >
            <ArrowLeft size={16} strokeWidth={1.8} />
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  /*
   * ==========================================
   * EMPTY WISHLIST
   * ==========================================
   */

  if (products.length === 0) {
    return (
      <section className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-md text-center">
          <div
            className="
              mx-auto
              flex
              h-20
              w-20
              items-center
              justify-center
              rounded-full
              bg-[#F8F3EF]
              text-[#7A8A80]
            "
          >
            <Heart size={32} strokeWidth={1.5} />
          </div>

          <h1 className="mt-6 text-2xl font-semibold text-[#1F2923]">Your wishlist is empty</h1>

          <p className="mt-2 text-sm leading-6 text-[#7A8A80]">
            Save your favorite products here and come back to them anytime.
          </p>

          <Link
            href="/shop"
            className="
              mt-6
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-[#2F6B4F]
              px-6
              py-3.5
              text-sm
              font-medium
              text-white
              transition-colors
              hover:bg-[#24543E]
            "
          >
            Start Shopping
            <ArrowLeft size={16} strokeWidth={1.8} />
          </Link>
        </div>
      </section>
    );
  }

  /*
   * ==========================================
   * WISHLIST
   * ==========================================
   */

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* ========================================
          HEADER
      ======================================== */}

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9A8174]">Saved</p>

          <h1 className="mt-2 text-2xl font-semibold text-[#1F2923] sm:text-3xl">Your Wishlist</h1>

          <p className="mt-2 text-sm text-[#7A8A80]">
            {itemCount} {itemCount === 1 ? "item" : "items"} saved
          </p>
        </div>

        <Link
          href="/shop"
          className="
            hidden
            items-center
            gap-2
            text-sm
            font-medium
            text-[#6F8075]
            transition-colors
            hover:text-[#2F6B4F]
            sm:inline-flex
          "
        >
          <ArrowLeft size={16} strokeWidth={1.8} />
          Continue Shopping
        </Link>
      </div>

      {/* ========================================
          CONTENT
      ======================================== */}

      <div
        className="
          mt-8
          rounded-2xl
          border
          border-[#E8ECE8]
          bg-white
          p-5
          sm:p-6
        "
      >
        <div className="divide-y divide-[#E8ECE8]">
          {products.map((product) => (
            <WishlistItem
              key={product._id}
              product={product}
              onRemove={removeFromWishlist}
              isRemoving={isRemovingFromWishlist}
            />
          ))}
        </div>

        {/* Mobile continue shopping */}

        <Link
          href="/shop"
          className="
            mt-6
            inline-flex
            items-center
            gap-2
            text-sm
            font-medium
            text-[#6F8075]
            transition-colors
            hover:text-[#2F6B4F]
            sm:hidden
          "
        >
          <ArrowLeft size={16} strokeWidth={1.8} />
          Continue Shopping
        </Link>
      </div>

      {isFetching && <p className="mt-3 text-right text-xs text-[#7A8A80]">Updating wishlist...</p>}
    </section>
  );
}
