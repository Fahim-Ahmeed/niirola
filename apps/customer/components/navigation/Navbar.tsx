"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/features/auth/context/AuthContext";

export default function Navbar() {
  const { user, isLoading, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      await logout();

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
          className="shrink-0 text-2xl font-semibold tracking-tight text-stone-900 transition hover:text-[#a17c52]"
        >
          Niirola
        </Link>

        {/* =========================
            Desktop Navigation
        ========================== */}

        <div className="hidden items-center gap-7 lg:flex">
          <Link
            href="/"
            className="text-sm font-medium text-stone-700 transition hover:text-[#a17c52]"
          >
            Home
          </Link>

          <Link
            href="/shop"
            className="text-sm font-medium text-stone-700 transition hover:text-[#a17c52]"
          >
            Shop
          </Link>

          <Link
            href="/categories"
            className="text-sm font-medium text-stone-700 transition hover:text-[#a17c52]"
          >
            Categories
          </Link>

          <Link
            href="/new-arrivals"
            className="text-sm font-medium text-stone-700 transition hover:text-[#a17c52]"
          >
            New Arrivals
          </Link>

          <Link
            href="/best-sellers"
            className="text-sm font-medium text-stone-700 transition hover:text-[#a17c52]"
          >
            Best Sellers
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
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition hover:bg-[#a17c52]/10 hover:text-[#a17c52]"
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
            aria-label="Wishlist"
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition hover:bg-[#a17c52]/10 hover:text-[#a17c52]"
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
          </Link>

          {/* Cart */}

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition hover:bg-[#a17c52]/10 hover:text-[#a17c52]"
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

            <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#a17c52] px-1 text-[9px] font-semibold text-white">
              0
            </span>
          </Link>

          {/* Account */}

          {isLoading ? (
            <div
              aria-label="Loading account"
              className="h-9 w-9 animate-pulse rounded-full bg-stone-200"
            />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                aria-label="Open account menu"
                aria-expanded={isAccountMenuOpen}
                onClick={() => setIsAccountMenuOpen((value) => !value)}
                className="flex h-10 items-center gap-2 rounded-full border border-stone-200 px-3 text-sm font-medium text-stone-700 transition hover:border-[#a17c52]/40 hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#a17c52] text-xs font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>

                <span className="max-w-24 truncate">{user.name}</span>

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className={`h-4 w-4 transition-transform ${
                    isAccountMenuOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {isAccountMenuOpen && (
                <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-2xl border border-stone-200 bg-white py-2 shadow-lg">
                  <div className="border-b border-stone-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-stone-900">{user.name}</p>

                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>

                  <Link
                    href="/account"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-stone-700 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
                  >
                    My Account
                  </Link>

                  <Link
                    href="/orders"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-stone-700 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
                  >
                    My Orders
                  </Link>

                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoggingOut ? "Signing out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-[#a17c52]/10 hover:text-[#a17c52]"
              >
                Sign In
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-[#a17c52] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#8f6d48]"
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
            aria-label="Shopping cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition hover:bg-[#a17c52]/10 hover:text-[#a17c52]"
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

            <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#a17c52] px-1 text-[9px] font-semibold text-white">
              0
            </span>
          </Link>

          {/* Menu */}

          <button
            type="button"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((value) => !value)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition hover:bg-[#a17c52]/10 hover:text-[#a17c52]"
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
        <div className="border-t border-stone-100 bg-white lg:hidden">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
            {/* Search */}

            <Link
              href="/search"
              onClick={closeMobileMenu}
              className="mb-5 flex items-center gap-3 rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-500 transition focus:border-[#a17c52] focus:text-[#a17c52]"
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

            {/* Links */}

            <div className="space-y-1">
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="block rounded-xl px-4 py-3 text-sm font-medium text-stone-800 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
              >
                Home
              </Link>

              <Link
                href="/shop"
                onClick={closeMobileMenu}
                className="block rounded-xl px-4 py-3 text-sm font-medium text-stone-800 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
              >
                Shop
              </Link>

              <Link
                href="/categories"
                onClick={closeMobileMenu}
                className="block rounded-xl px-4 py-3 text-sm font-medium text-stone-800 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
              >
                Categories
              </Link>

              <Link
                href="/new-arrivals"
                onClick={closeMobileMenu}
                className="block rounded-xl px-4 py-3 text-sm font-medium text-stone-800 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
              >
                New Arrivals
              </Link>

              <Link
                href="/best-sellers"
                onClick={closeMobileMenu}
                className="block rounded-xl px-4 py-3 text-sm font-medium text-stone-800 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
              >
                Best Sellers
              </Link>

              <Link
                href="/wishlist"
                onClick={closeMobileMenu}
                className="block rounded-xl px-4 py-3 text-sm font-medium text-stone-800 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
              >
                Wishlist
              </Link>
            </div>

            {/* Account section */}

            <div className="mt-5 border-t border-stone-100 pt-5">
              {isLoading ? (
                <div className="h-11 animate-pulse rounded-xl bg-stone-100" />
              ) : user ? (
                <div className="space-y-1">
                  <div className="mb-3 rounded-xl bg-[#a17c52]/5 px-4 py-3">
                    <p className="text-sm font-semibold text-stone-900">{user.name}</p>

                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>

                  <Link
                    href="/account"
                    onClick={closeMobileMenu}
                    className="block rounded-xl px-4 py-3 text-sm font-medium text-stone-800 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
                  >
                    My Account
                  </Link>

                  <Link
                    href="/orders"
                    onClick={closeMobileMenu}
                    className="block rounded-xl px-4 py-3 text-sm font-medium text-stone-800 transition hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
                  >
                    My Orders
                  </Link>

                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={handleLogout}
                    className="w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    {isLoggingOut ? "Signing out..." : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="grid gap-2">
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="rounded-xl border border-stone-200 px-4 py-3 text-center text-sm font-medium text-stone-800 transition hover:border-[#a17c52]/40 hover:bg-[#a17c52]/5 hover:text-[#a17c52]"
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className="rounded-xl bg-[#a17c52] px-4 py-3 text-center text-sm font-medium text-white transition hover:bg-[#8f6d48]"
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
