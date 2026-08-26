"use client";
import { useAppDispatch } from "@/store/hooks";
import { baseApi } from "@/store/api/baseApi";
import Link from "next/link";
import { useState } from "react";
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

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      await logout();

      /*
       * Clear all RTK Query cached data.
       *
       * This is important because RTK Query cache is not
       * automatically separated by authenticated user.
       *
       * Without this, User B can temporarily see User A's:
       * - cart
       * - addresses
       * - wishlist
       * - orders
       * etc.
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

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* =========================
            Logo
        ========================== */}

        <Link
          href="/"
          onClick={closeMobileMenu}
          className="
            shrink-0
            text-2xl
            font-semibold
            tracking-tight
            text-[#1F5C45]
            transition
            hover:text-[#164536]
          "
        >
          Niirola
        </Link>

        {/* =========================
            Desktop Navigation
        ========================== */}

        <div className="hidden items-center gap-7 lg:flex">
          <Link
            href="/"
            className="
              text-sm
              font-medium
              text-stone-700
              transition
              hover:text-[#1F5C45]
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
              hover:text-[#1F5C45]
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
              hover:text-[#1F5C45]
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
              hover:text-[#1F5C45]
            "
          >
            Brands
          </Link>
        </div>

        {/* =========================
            Desktop Actions
        ========================== */}

        <div className="hidden items-center gap-4 lg:flex">
          {/* Search */}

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
              hover:text-[#1F5C45]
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

          {/* Wishlist */}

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
    hover:text-[#1F5C45]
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
        bg-[#1F5C45]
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

          {/* Cart */}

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
              hover:text-[#1F5C45]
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

            {/* Cart Item Count */}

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
                px-1
                text-[9px]
                font-semibold
                text-white
              "
              style={{ backgroundColor: "#1F5C45" }}
            >
              {itemCount}
            </span>
          </Link>

          {/* =========================
              Account
          ========================== */}

          {isLoading ? (
            <div
              aria-label="Loading account"
              className="h-9 w-9 animate-pulse rounded-full bg-[#E8F1EC]"
            />
          ) : user ? (
            <div className="relative">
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
                  hover:border-[#1F5C45]/40
                  hover:bg-[#E8F1EC]
                  hover:text-[#1F5C45]
                "
              >
                {/* User Avatar */}

                <span
                  className="
                    flex
                    h-7
                    w-7
                    items-center
                    justify-center
                    rounded-full
                    text-xs
                    font-semibold
                    text-white
                  "
                  style={{ backgroundColor: "#1F5C45" }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </span>

                {/* User Name */}

                <span className="max-w-24 truncate">{user.name}</span>

                {/* Chevron */}

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className={`h-4 w-4 transition-transform ${
                    isAccountMenuOpen ? "rotate-180 text-[#1F5C45]" : ""
                  }`}
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {/* Account Dropdown */}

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
                    <p className="truncate text-sm font-semibold text-[#1F5C45]">{user.name}</p>

                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>

                  {/* My Account */}

                  <Link
                    href="/account"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="
                      block
                      px-4
                      py-2.5
                      text-sm
                      text-stone-700
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[#1F5C45]
                    "
                  >
                    My Account
                  </Link>

                  {/* My Orders */}

                  <Link
                    href="/order"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="
                      block
                      px-4
                      py-2.5
                      text-sm
                      text-stone-700
                      transition
                      hover:bg-[#E8F1EC]
                      hover:text-[#1F5C45]
                    "
                  >
                    My Orders
                  </Link>

                  {/* Logout */}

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
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {/* Sign In */}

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
                  hover:text-[#1F5C45]
                "
              >
                Sign In
              </Link>

              {/* Create Account */}

              <Link
                href="/register"
                className="
                  rounded-full
                  px-4
                  py-2
                  text-sm
                  font-medium
                  text-white
                  transition
                  hover:opacity-95
                "
                style={{ backgroundColor: "#1F5C45" }}
              >
                Create Account
              </Link>
            </div>
          )}
        </div>

        {/* =========================
            Mobile Actions
        ========================== */}

        <div className="flex items-center gap-2 lg:hidden">
          {/* Cart */}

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
              hover:text-[#1F5C45]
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

            {/* Mobile Cart Count */}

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
                px-1
                text-[9px]
                font-semibold
                text-white
              "
              style={{ backgroundColor: "#1F5C45" }}
            >
              {itemCount}
            </span>
          </Link>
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
    hover:text-[#1F5C45]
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
        bg-[#1F5C45]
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

          {/* Menu */}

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
              hover:text-[#1F5C45]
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

      {/* =========================
          Mobile Navigation
      ========================== */}

      {isMobileMenuOpen && (
        <div className="border-t border-[#E8F1EC] bg-white lg:hidden">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
            {/* Search */}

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
                focus:border-[#1F5C45]
                focus:text-[#1F5C45]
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

            {/* Mobile Links */}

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
                  hover:text-[#1F5C45]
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
                  hover:text-[#1F5C45]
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
                  hover:text-[#1F5C45]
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
                  hover:text-[#1F5C45]
                "
              >
                Brands
              </Link>
            </div>

            {/* =========================
                Mobile Account Section
            ========================== */}

            <div className="mt-5 border-t border-[#E8F1EC] pt-5">
              {isLoading ? (
                <div className="h-11 animate-pulse rounded-xl bg-[#E8F1EC]" />
              ) : user ? (
                <div className="space-y-1">
                  {/* User Information */}

                  <div className="mb-3 rounded-xl bg-[#E8F1EC] px-4 py-3">
                    <p className="text-sm font-semibold text-[#1F5C45]">{user.name}</p>

                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>

                  {/* My Account */}

                  <Link
                    href="/account"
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
                      hover:text-[#1F5C45]
                    "
                  >
                    My Account
                  </Link>

                  {/* My Orders */}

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
                      hover:text-[#1F5C45]
                    "
                  >
                    My Orders
                  </Link>

                  {/* Logout */}

                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={handleLogout}
                    className="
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
                      disabled:opacity-50
                    "
                  >
                    {isLoggingOut ? "Signing out..." : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="grid gap-2">
                  {/* Sign In */}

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
                      hover:border-[#1F5C45]/40
                      hover:bg-[#E8F1EC]
                      hover:text-[#1F5C45]
                    "
                  >
                    Sign In
                  </Link>

                  {/* Create Account */}

                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className="
                      rounded-xl
                      px-4
                      py-3
                      text-center
                      text-sm
                      font-medium
                      text-white
                      transition
                      hover:opacity-95
                    "
                    style={{ backgroundColor: "#1F5C45" }}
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
