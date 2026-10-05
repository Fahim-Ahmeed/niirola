"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import type { FormEvent } from "react";
import type {
  BrandSuggestion,
  CategorySuggestion,
  ProductSuggestion,
} from "@/store/api/productsApi";
import NavbarSearch from "./NavbarSearch";

interface MobileNavbarProps {
  onSuggestionSelect: (
    suggestion: ProductSuggestion | BrandSuggestion | CategorySuggestion
  ) => void;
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

  isNavItemActive: (href: string) => boolean;

  mobileSearch: string;
  setMobileSearch: (value: string) => void;

  handleSearch: (event: FormEvent<HTMLFormElement>, value: string) => void;

  user: {
    name?: string | null;
    email?: string | null;
  } | null;

  isLoading: boolean;

  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (value: boolean | ((current: boolean) => boolean)) => void;

  closeMobileMenu: () => void;

  handleLogout: () => void | Promise<void>;

  isLoggingOut: boolean;

  itemCount: number;
  wishlistItemCount: number;

  fallbackLogo: string;
}

export default function MobileNavbar({
  general,
  navbar,
  mobileSearch,
  setMobileSearch,
  handleSearch,
  isMobileMenuOpen,
  setIsMobileMenuOpen,

  onSuggestionSelect,
  closeMobileMenu,
  fallbackLogo,
}: MobileNavbarProps) {
  return (
    <div className="lg:hidden">
      {/* ------------------------------------------------------------------ */}
      {/* Top Row                                                            */}
      {/* ------------------------------------------------------------------ */}

      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-4">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="min-w-0 shrink-0"
          aria-label={`${general.storeName} home`}
        >
          <Image
            src={navbar.logo?.url || fallbackLogo}
            alt={navbar.logo?.alt || general.storeName}
            width={112}
            height={34}
            priority
            className="h-8 w-auto max-w-[120px] object-contain"
          />
        </Link>

        {/* Menu Button */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((current) => !current)}
          aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation-drawer"
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-full
            transition-colors
            duration-200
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
          {isMobileMenuOpen ? (
            <X size={21} strokeWidth={1.9} />
          ) : (
            <Menu size={21} strokeWidth={1.9} />
          )}
        </button>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Search Row                                                         */}
      {/* ------------------------------------------------------------------ */}

      <div
        className="
          border-t
          px-3
          py-2.5
          sm:px-4
        "
        style={{
          borderColor: "var(--navbar-border)",
          backgroundColor: "var(--navbar-background)",
        }}
      >
        <NavbarSearch
          value={mobileSearch}
          onChange={setMobileSearch}
          onSubmit={(event) => handleSearch(event, mobileSearch)}
          onSuggestionSelect={onSuggestionSelect}
          mobile
        />
      </div>
    </div>
  );
}
