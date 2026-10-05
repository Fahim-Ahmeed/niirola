"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Heart, ShoppingCart, User } from "lucide-react";
import type { FormEvent } from "react";
import type {
  BrandSuggestion,
  CategorySuggestion,
  ProductSuggestion,
} from "@/store/api/productsApi";
import NavbarSearch from "./NavbarSearch";

interface DesktopNavbarProps {
  general: {
    storeName: string;
  };

  navbar: {
    isEnabled: boolean;
    logo?: {
      url: string;
      alt?: string;
    };
  };

  navigationItems: Array<{
    _id?: string;
    label: string;
    href: string;
    isVisible: boolean;
    sortOrder: number;
    openInNewTab: boolean;
  }>;

  pathname: string;

  isNavItemActive: (href: string) => boolean;

  desktopSearch: string;
  setDesktopSearch: (value: string) => void;

  handleSearch: (event: FormEvent<HTMLFormElement>, value: string) => void;
  onSuggestionSelect: (
    suggestion: ProductSuggestion | BrandSuggestion | CategorySuggestion
  ) => void;
  user: {
    name?: string | null;
    email?: string | null;
  } | null;

  isLoading: boolean;

  isAccountMenuOpen: boolean;
  setIsAccountMenuOpen: (value: boolean | ((current: boolean) => boolean)) => void;

  closeAccountMenu: () => void;

  handleLogout: () => void | Promise<void>;

  isLoggingOut: boolean;

  itemCount: number;
  wishlistItemCount: number;

  fallbackLogo: string;
}

export default function DesktopNavbar({
  general,
  navbar,
  navigationItems,
  isNavItemActive,
  desktopSearch,
  setDesktopSearch,
  handleSearch,
  user,
  isLoading,
  onSuggestionSelect,
  isAccountMenuOpen,
  setIsAccountMenuOpen,
  closeAccountMenu,
  handleLogout,
  isLoggingOut,
  itemCount,
  wishlistItemCount,
  fallbackLogo,
}: DesktopNavbarProps) {
  return (
    <div className="mx-auto hidden max-w-7xl lg:block">
      {/* TOP ROW */}
      <div className="flex h-[76px] items-center gap-6 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="shrink-0" aria-label={`${general.storeName} home`}>
          <Image
            src={navbar.logo?.url || fallbackLogo}
            alt={navbar.logo?.alt || general.storeName}
            width={140}
            height={40}
            priority
            className="h-10 w-auto object-contain"
          />
        </Link>

        {/* Search */}
        <div className="min-w-0 flex-1">
          <NavbarSearch
            value={desktopSearch}
            onChange={setDesktopSearch}
            onSubmit={(event) => handleSearch(event, desktopSearch)}
            onSuggestionSelect={onSuggestionSelect}
          />
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Wishlist */}
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              transition
            "
            style={{
              color: "var(--navbar-text)",
            }}
            onMouseEnter={(event) => {
              event.currentTarget.style.backgroundColor = "var(--navbar-hover)";
              event.currentTarget.style.color = "var(--navbar-active)";
            }}
            onMouseLeave={(event) => {
              event.currentTarget.style.backgroundColor = "transparent";
              event.currentTarget.style.color = "var(--navbar-text)";
            }}
          >
            <Heart size={20} strokeWidth={1.8} />

            {wishlistItemCount > 0 && (
              <span
                className="
                  absolute
                  -right-0.5
                  -top-0.5
                  flex
                  h-5
                  min-w-5
                  items-center
                  justify-center
                  rounded-full
                  px-1
                  text-[10px]
                  font-semibold
                  text-white
                "
                style={{
                  backgroundColor: "var(--color-primary)",
                }}
              >
                {wishlistItemCount > 99 ? "99+" : wishlistItemCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              transition
            "
            style={{
              color: "var(--navbar-text)",
            }}
            onMouseEnter={(event) => {
              event.currentTarget.style.backgroundColor = "var(--navbar-hover)";
              event.currentTarget.style.color = "var(--navbar-active)";
            }}
            onMouseLeave={(event) => {
              event.currentTarget.style.backgroundColor = "transparent";
              event.currentTarget.style.color = "var(--navbar-text)";
            }}
          >
            <ShoppingCart size={20} strokeWidth={1.8} />

            {itemCount > 0 && (
              <span
                className="
                  absolute
                  -right-0.5
                  -top-0.5
                  flex
                  h-5
                  min-w-5
                  items-center
                  justify-center
                  rounded-full
                  px-1
                  text-[10px]
                  font-semibold
                  text-white
                "
                style={{
                  backgroundColor: "var(--color-primary)",
                }}
              >
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>

          {/* Account */}
          <div className="relative">
            {isLoading ? (
              <div
                className="h-10 w-10 animate-pulse rounded-full"
                style={{
                  backgroundColor: "var(--navbar-hover)",
                }}
              />
            ) : user ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsAccountMenuOpen((current) => !current)}
                  aria-expanded={isAccountMenuOpen}
                  aria-label="Open account menu"
                  className="
                    flex
                    h-10
                    items-center
                    gap-2
                    rounded-full
                    border
                    px-2
                    transition
                  "
                  style={{
                    borderColor: "var(--navbar-border)",
                    color: "var(--navbar-text)",
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = "var(--navbar-hover)";
                    event.currentTarget.style.borderColor = "var(--navbar-active)";
                    event.currentTarget.style.color = "var(--navbar-active)";
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = "transparent";
                    event.currentTarget.style.borderColor = "var(--navbar-border)";
                    event.currentTarget.style.color = "var(--navbar-text)";
                  }}
                >
                  <span
                    className="
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-full
                      text-white
                    "
                    style={{
                      backgroundColor: "var(--color-primary)",
                    }}
                  >
                    <User size={17} />
                  </span>

                  <ChevronDown
                    size={15}
                    className={`hidden xl:block transition-transform ${
                      isAccountMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isAccountMenuOpen && (
                  <div
                    className="
                      absolute
                      right-0
                      top-12
                      z-50
                      w-56
                      overflow-hidden
                      rounded-xl
                      border
                      bg-white
                      shadow-lg
                    "
                    style={{
                      borderColor: "var(--navbar-border)",
                    }}
                  >
                    <div className="border-b px-4 py-3">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {user.name || user.email || "My Account"}
                      </p>

                      {user.email && (
                        <p className="mt-0.5 truncate text-xs text-stone-500">{user.email}</p>
                      )}
                    </div>

                    <div className="p-1.5">
                      <Link
                        href="/profile"
                        onClick={closeAccountMenu}
                        className="
                          block
                          rounded-lg
                          px-3
                          py-2.5
                          text-sm
                          text-stone-700
                          transition
                        "
                        onMouseEnter={(event) => {
                          event.currentTarget.style.backgroundColor = "var(--navbar-hover)";
                          event.currentTarget.style.color = "var(--navbar-active)";
                        }}
                        onMouseLeave={(event) => {
                          event.currentTarget.style.backgroundColor = "transparent";
                          event.currentTarget.style.color = "";
                        }}
                      >
                        Profile
                      </Link>

                      <Link
                        href="/orders"
                        onClick={closeAccountMenu}
                        className="
                          block
                          rounded-lg
                          px-3
                          py-2.5
                          text-sm
                          text-stone-700
                          transition
                        "
                        onMouseEnter={(event) => {
                          event.currentTarget.style.backgroundColor = "var(--navbar-hover)";
                          event.currentTarget.style.color = "var(--navbar-active)";
                        }}
                        onMouseLeave={(event) => {
                          event.currentTarget.style.backgroundColor = "transparent";
                          event.currentTarget.style.color = "";
                        }}
                      >
                        Orders
                      </Link>

                      <Link
                        href="/address"
                        onClick={closeAccountMenu}
                        className="
                          block
                          rounded-lg
                          px-3
                          py-2.5
                          text-sm
                          text-stone-700
                          transition
                        "
                        onMouseEnter={(event) => {
                          event.currentTarget.style.backgroundColor = "var(--navbar-hover)";
                          event.currentTarget.style.color = "var(--navbar-active)";
                        }}
                        onMouseLeave={(event) => {
                          event.currentTarget.style.backgroundColor = "transparent";
                          event.currentTarget.style.color = "";
                        }}
                      >
                        Addresses
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="
                          mt-1
                          block
                          w-full
                          rounded-lg
                          px-3
                          py-2.5
                          text-left
                          text-sm
                          text-red-600
                          transition
                          hover:bg-red-50
                          disabled:cursor-not-allowed
                          disabled:opacity-60
                        "
                      >
                        {isLoggingOut ? "Signing out..." : "Logout"}
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="
                    rounded-full
                    px-3
                    py-2
                    text-sm
                    font-medium
                    transition
                  "
                  style={{
                    color: "var(--navbar-active)",
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = "var(--navbar-hover)";
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  Sign in
                </Link>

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
                  "
                  style={{
                    backgroundColor: "var(--color-primary)",
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = "var(--color-secondary)";
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = "var(--color-primary)";
                  }}
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DESKTOP NAVIGATION */}
      {navbar.isEnabled && navigationItems.length > 0 && (
        <div
          className="
              flex
              min-h-12
              items-center
              justify-center
              border-t
              px-4
              sm:px-6
              lg:px-8
            "
          style={{
            borderColor: "var(--navbar-border)",
          }}
        >
          <nav aria-label="Main navigation" className="flex items-center gap-2">
            {navigationItems.map((item) => {
              const active = isNavItemActive(item.href);

              return (
                <Link
                  key={item._id || `${item.href}-${item.sortOrder}-${item.label}`}
                  href={item.href}
                  target={item.openInNewTab ? "_blank" : undefined}
                  rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                  className="
                      rounded-lg
                      px-4
                      py-2
                      text-sm
                      font-medium
                      transition
                    "
                  style={{
                    color: active ? "var(--navbar-active)" : "var(--navbar-text)",
                    backgroundColor: active ? "var(--navbar-hover)" : "transparent",
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = "var(--navbar-hover)";
                    event.currentTarget.style.color = "var(--navbar-active)";
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = active
                      ? "var(--navbar-hover)"
                      : "transparent";

                    event.currentTarget.style.color = active
                      ? "var(--navbar-active)"
                      : "var(--navbar-text)";
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
}
