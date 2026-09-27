"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { useAppDispatch } from "@/store/hooks";
import { baseApi } from "@/store/api/baseApi";

import { useWishlist } from "@/features/wishlist/hooks/useWishlist";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/hooks/useCart";

export default function Navbar() {
  const { user, isLoading, logout } = useAuth();

  const dispatch = useAppDispatch();

  const { itemCount } = useCart();
  const { itemCount: wishlistItemCount } = useWishlist();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      await logout();

      /*
       * Clear all RTK Query cached data after logout.
       *
       * This prevents authenticated data from the previous
       * user from remaining temporarily in the client cache.
       */
      dispatch(baseApi.util.resetApiState());

      setIsAccountMenuOpen(false);
      setIsMobileMenuOpen(false);
    } catch (error) {
      console.error("LOGOUT FAILED:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  // =====================================================
  // MOBILE MENU
  // =====================================================

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // =====================================================
  // ACCOUNT MENU
  // =====================================================

  const closeAccountMenu = () => {
    setIsAccountMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="
          mx-auto
          flex
          h-16
          max-w-7xl
          items-center
          justify-between
          px-4
          sm:px-6
          lg:px-8
        "
      >
        {/* =================================================
            LOGO
        ================================================== */}

        <Link href="/" onClick={closeMobileMenu} className="shrink-0" aria-label="Niirola home">
          <Image
            src="/niroola.jpeg"
            alt="Niirola"
            width={140}
            height={40}
            priority
            className="h-10 w-auto object-contain"
          />
        </Link>

        {/* =================================================
            DESKTOP NAVIGATION
        ================================================== */}

        <div className="hidden items-center gap-7 lg:flex">
          <Link
            href="/"
            className="
              text-sm
              font-medium
              text-stone-700
              transition
              hover:text-[var(--color-primary)]
            "
          >
            Home
          </Link>

          <Link
            href="/shop"
            className="
              text-sm
              font-medium
              text-stone-700
              transition
              hover:text-[var(--color-primary)]
            "
          >
            Shop
          </Link>

          <Link
            href="/categories"
            className="
              text-sm
              font-medium
              text-stone-700
              transition
              hover:text-[var(--color-primary)]
            "
          >
            Categories
          </Link>

          <Link
            href="/brands"
            className="
              text-sm
              font-medium
              text-stone-700
              transition
              hover:text-[var(--color-primary)]
            "
          >
            Brands
          </Link>
        </div>

        {/* =================================================
            DESKTOP ACTIONS
        ================================================== */}

        <div className="hidden items-center gap-4 lg:flex">
          {/* -------------------------------------------------
              SEARCH
          -------------------------------------------------- */}

          <Link
            href="/search"
            aria-label="Search products"
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              text-stone-600
              transition
              hover:bg-[#E8F1EC]
              hover:text-[var(--color-primary)]
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
          </Link>

          {/* -------------------------------------------------
              WISHLIST
          -------------------------------------------------- */}

          <Link
            href="/wishlist"
            aria-label={`Wishlist with ${wishlistItemCount} items`}
            className="
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              text-stone-600
              transition
              hover:bg-[#E8F1EC]
              hover:text-[var(--color-primary)]
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M20.8 8.7c0 5.5-8.8 10.3-8.8 10.3S3.2 14.2 3.2 8.7A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" />
            </svg>

            {wishlistItemCount > 0 && (
              <span
                className="
                  absolute
                  -right-0.5
                  -top-0.5
                  z-10
                  flex
                  h-4
                  min-w-4
                  items-center
                  justify-center
                  rounded-full
                  bg-[var(--color-primary)]
                  px-1
                  text-[9px]
                  font-semibold
                  leading-none
                  text-white
                  ring-2
                  ring-white
                "
              >
                {wishlistItemCount}
              </span>
            )}
          </Link>

          {/* -------------------------------------------------
              CART
          -------------------------------------------------- */}

          <Link
            href="/cart"
            aria-label={`Shopping cart with ${itemCount} items`}
            className="
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              text-stone-600
              transition
              hover:bg-[#E8F1EC]
              hover:text-[var(--color-primary)]
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6" />
              <circle cx="9" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>

            <span
              className="
                absolute
                right-0
                top-0
                flex
                h-4
                min-w-4
                items-center
                justify-center
                rounded-full
                bg-[var(--color-primary)]
                px-1
                text-[9px]
                font-semibold
                leading-none
                text-white
              "
            >
              {itemCount}
            </span>
          </Link>

          {/* =================================================
              ACCOUNT
          ================================================== */}

          {isLoading ? (
            <div
              aria-label="Loading account"
              className="h-9 w-9 animate-pulse rounded-full bg-[#E8F1EC]"
            />
          ) : user ? (
            <div className="relative">
              {/* -------------------------------------------------
                  ACCOUNT BUTTON
              -------------------------------------------------- */}

              <button
                type="button"
                aria-label="Open account menu"
                aria-expanded={isAccountMenuOpen}
                onClick={() => setIsAccountMenuOpen((value) => !value)}
                className="
                  flex
                  h-10
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-stone-200
                  px-3
                  text-sm
                  font-medium
                  text-stone-700
                  transition
                  hover:border-[var(--color-primary)]/40
                  hover:bg-[#E8F1EC]
                  hover:text-[var(--color-primary)]
                "
              >
                {/* Avatar */}

                <span
                  className="
                    flex
                    h-7
                    w-7
                    items-center
                    justify-center
                    rounded-full
                    bg-[var(--color-primary)]
                    text-xs
                    font-semibold
                    text-white
                  "
                >
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </span>

                {/* Name */}

                <span className="max-w-24 truncate">{user.name}</span>

                {/* Chevron */}

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className={`h-4 w-4 transition-transform ${
                    isAccountMenuOpen ? "rotate-180 text-[var(--color-primary)]" : ""
                  }`}
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {/* -------------------------------------------------
                  ACCOUNT DROPDOWN
              -------------------------------------------------- */}

              {isAccountMenuOpen && (
                <div
                  className="
                    absolute
                    right-0
                    top-12
                    w-56
                    overflow-hidden
                    rounded-2xl
                    border
                    border-stone-200
                    bg-white
                    py-2
                    shadow-lg
                  "
                >
                  {/* User Information */}

                  <div className="border-b border-stone-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-[var(--color-primary)]">
                      {user.name}
                    </p>

                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>

                  {/* -------------------------------------------------
                      MY PROFILE
                  -------------------------------------------------- */}

                  <Link
                    href="/profile"
                    onClick={closeAccountMenu}
                    className="
                      block
                      px-4
                      py-2.5
                      text-sm
                      font-medium
                      text-stone-700
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[var(--color-primary)]
                    "
                  >
                    My Profile
                  </Link>

                  {/* -------------------------------------------------
                      MY ORDERS
                  -------------------------------------------------- */}

                  <Link
                    href="/order"
                    onClick={closeAccountMenu}
                    className="
                      block
                      px-4
                      py-2.5
                      text-sm
                      text-stone-700
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[var(--color-primary)]
                    "
                  >
                    My Orders
                  </Link>

                  {/* -------------------------------------------------
                      MY ADDRESSES
                  -------------------------------------------------- */}

                  <Link
                    href="/address"
                    onClick={closeAccountMenu}
                    className="
                      block
                      px-4
                      py-2.5
                      text-sm
                      text-stone-700
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[var(--color-primary)]
                    "
                  >
                    My Addresses
                  </Link>

                  {/* -------------------------------------------------
                      WISHLIST
                  -------------------------------------------------- */}

                  <Link
                    href="/wishlist"
                    onClick={closeAccountMenu}
                    className="
                      block
                      px-4
                      py-2.5
                      text-sm
                      text-stone-700
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[var(--color-primary)]
                    "
                  >
                    Wishlist
                  </Link>

                  {/* -------------------------------------------------
                      LOGOUT
                  -------------------------------------------------- */}

                  <div className="mt-1 border-t border-stone-100 pt-1">
                    <button
                      type="button"
                      disabled={isLoggingOut}
                      onClick={handleLogout}
                      className="
                        w-full
                        px-4
                        py-2.5
                        text-left
                        text-sm
                        font-medium
                        text-red-600
                        transition
                        hover:bg-red-50
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                      "
                    >
                      {isLoggingOut ? "Signing out..." : "Logout"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* -------------------------------------------------
               GUEST ACTIONS
            -------------------------------------------------- */

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="
                  rounded-full
                  px-4
                  py-2
                  text-sm
                  font-medium
                  text-stone-700
                  transition
                  hover:bg-[#E8F1EC]
                  hover:text-[var(--color-primary)]
                "
              >
                Sign In
              </Link>

              <Link
                href="/register"
                className="
                  rounded-full
                  bg-[var(--color-primary)]
                  px-4
                  py-2
                  text-sm
                  font-medium
                  text-white
                  transition
                  hover:bg-[var(--color-secondary)]
                "
              >
                Create Account
              </Link>
            </div>
          )}
        </div>

        {/* =================================================
            MOBILE ACTIONS
        ================================================== */}

        <div className="flex items-center gap-2 lg:hidden">
          {/* -------------------------------------------------
              CART
          -------------------------------------------------- */}

          <Link
            href="/cart"
            aria-label={`Shopping cart with ${itemCount} items`}
            className="
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              text-stone-700
              transition
              hover:bg-[#E8F1EC]
              hover:text-[var(--color-primary)]
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6" />
              <circle cx="9" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>

            <span
              className="
                absolute
                right-0
                top-0
                flex
                h-4
                min-w-4
                items-center
                justify-center
                rounded-full
                bg-[var(--color-primary)]
                px-1
                text-[9px]
                font-semibold
                leading-none
                text-white
              "
            >
              {itemCount}
            </span>
          </Link>

          {/* -------------------------------------------------
              WISHLIST
          -------------------------------------------------- */}

          <Link
            href="/wishlist"
            aria-label={`Wishlist with ${wishlistItemCount} items`}
            className="
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              text-stone-600
              transition
              hover:bg-[#E8F1EC]
              hover:text-[var(--color-primary)]
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M20.8 8.7c0 5.5-8.8 10.3-8.8 10.3S3.2 14.2 3.2 8.7A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" />
            </svg>

            {wishlistItemCount > 0 && (
              <span
                className="
                  absolute
                  -right-0.5
                  -top-0.5
                  z-10
                  flex
                  h-4
                  min-w-4
                  items-center
                  justify-center
                  rounded-full
                  bg-[var(--color-primary)]
                  px-1
                  text-[9px]
                  font-semibold
                  leading-none
                  text-white
                  ring-2
                  ring-white
                "
              >
                {wishlistItemCount}
              </span>
            )}
          </Link>

          {/* -------------------------------------------------
              MOBILE MENU BUTTON
          -------------------------------------------------- */}

          <button
            type="button"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((value) => !value)}
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              text-stone-700
              transition
              hover:bg-[#E8F1EC]
              hover:text-[var(--color-primary)]
            "
          >
            {isMobileMenuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* =====================================================
          MOBILE NAVIGATION
      ====================================================== */}

      {isMobileMenuOpen && (
        <div className="border-t border-[#E8F1EC] bg-white lg:hidden">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
            {/* -------------------------------------------------
                SEARCH
            -------------------------------------------------- */}

            <Link
              href="/search"
              onClick={closeMobileMenu}
              className="
                mb-5
                flex
                items-center
                gap-3
                rounded-xl
                border
                border-stone-200
                px-4
                py-3
                text-sm
                text-stone-500
                transition
                hover:border-[var(--color-primary)]/40
                hover:text-[var(--color-primary)]
              "
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              Search products
            </Link>

            {/* -------------------------------------------------
                MAIN LINKS
            -------------------------------------------------- */}

            <div className="space-y-1">
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="
                  block
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  font-medium
                  text-stone-800
                  transition
                  hover:bg-[#E8F1EC]
                  hover:text-[var(--color-primary)]
                "
              >
                Home
              </Link>

              <Link
                href="/shop"
                onClick={closeMobileMenu}
                className="
                  block
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  font-medium
                  text-stone-800
                  transition
                  hover:bg-[#E8F1EC]
                  hover:text-[var(--color-primary)]
                "
              >
                Shop
              </Link>

              <Link
                href="/categories"
                onClick={closeMobileMenu}
                className="
                  block
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  font-medium
                  text-stone-800
                  transition
                  hover:bg-[#E8F1EC]
                  hover:text-[var(--color-primary)]
                "
              >
                Categories
              </Link>

              <Link
                href="/brands"
                onClick={closeMobileMenu}
                className="
                  block
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  font-medium
                  text-stone-800
                  transition
                  hover:bg-[#E8F1EC]
                  hover:text-[var(--color-primary)]
                "
              >
                Brands
              </Link>
            </div>

            {/* =================================================
                MOBILE ACCOUNT
            ================================================== */}

            <div className="mt-5 border-t border-[#E8F1EC] pt-5">
              {isLoading ? (
                <div className="h-11 animate-pulse rounded-xl bg-[#E8F1EC]" />
              ) : user ? (
                <div className="space-y-1">
                  {/* User Information */}

                  <div className="mb-3 rounded-xl bg-[#E8F1EC] px-4 py-3">
                    <p className="text-sm font-semibold text-[var(--color-primary)]">{user.name}</p>

                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>

                  {/* -------------------------------------------------
                      MY PROFILE
                  -------------------------------------------------- */}

                  <Link
                    href="/profile"
                    onClick={closeMobileMenu}
                    className="
                      block
                      rounded-xl
                      px-4
                      py-3
                      text-sm
                      font-medium
                      text-stone-800
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[var(--color-primary)]
                    "
                  >
                    My Profile
                  </Link>

                  {/* -------------------------------------------------
                      MY ORDERS
                  -------------------------------------------------- */}

                  <Link
                    href="/order"
                    onClick={closeMobileMenu}
                    className="
                      block
                      rounded-xl
                      px-4
                      py-3
                      text-sm
                      font-medium
                      text-stone-800
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[var(--color-primary)]
                    "
                  >
                    My Orders
                  </Link>

                  {/* -------------------------------------------------
                      MY ADDRESSES
                  -------------------------------------------------- */}

                  <Link
                    href="/address"
                    onClick={closeMobileMenu}
                    className="
                      block
                      rounded-xl
                      px-4
                      py-3
                      text-sm
                      font-medium
                      text-stone-800
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[var(--color-primary)]
                    "
                  >
                    My Addresses
                  </Link>

                  {/* -------------------------------------------------
                      WISHLIST
                  -------------------------------------------------- */}

                  <Link
                    href="/wishlist"
                    onClick={closeMobileMenu}
                    className="
                      block
                      rounded-xl
                      px-4
                      py-3
                      text-sm
                      font-medium
                      text-stone-800
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[var(--color-primary)]
                    "
                  >
                    Wishlist
                  </Link>

                  {/* -------------------------------------------------
                      LOGOUT
                  -------------------------------------------------- */}

                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={handleLogout}
                    className="
                      mt-1
                      w-full
                      rounded-xl
                      px-4
                      py-3
                      text-left
                      text-sm
                      font-medium
                      text-red-600
                      transition
                      hover:bg-red-50
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {isLoggingOut ? "Signing out..." : "Logout"}
                  </button>
                </div>
              ) : (
                /* -------------------------------------------------
                   GUEST MOBILE ACTIONS
                -------------------------------------------------- */

                <div className="grid gap-2">
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="
                      rounded-xl
                      border
                      border-stone-200
                      px-4
                      py-3
                      text-center
                      text-sm
                      font-medium
                      text-stone-800
                      transition
                      hover:border-[var(--color-primary)]/40
                      hover:bg-[#E8F1EC]
                      hover:text-[var(--color-primary)]
                    "
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className="
                      rounded-xl
                      bg-[var(--color-primary)]
                      px-4
                      py-3
                      text-center
                      text-sm
                      font-medium
                      text-white
                      transition
                      hover:bg-[var(--color-secondary)]
                    "
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
