"use client";

import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useStorefrontSettings } from "@/providers/StorefrontSettingsProvider";
import { useAppDispatch } from "@/store/hooks";
import { baseApi } from "@/store/api/baseApi";
import type {
  BrandSuggestion,
  CategorySuggestion,
  ProductSuggestion,
} from "@/store/api/productsApi";
import { useWishlist } from "@/features/wishlist/hooks/useWishlist";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/hooks/useCart";

import DesktopNavbar from "./DesktopNavbar";
import MobileNavbar from "./MobileNavbar";
import MobileMenu from "./MobileMenu";

const FALLBACK_LOGO = "/niroola.jpeg";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { user, isLoading, logout } = useAuth();
  const { general, navbar } = useStorefrontSettings();

  const { itemCount } = useCart();
  const { itemCount: wishlistItemCount } = useWishlist();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [desktopSearch, setDesktopSearch] = useState("");
  const [mobileSearch, setMobileSearch] = useState("");

  const navigationItems = useMemo(
    () =>
      [...navbar.items].filter((item) => item.isVisible).sort((a, b) => a.sortOrder - b.sortOrder),
    [navbar.items]
  );

  const navbarStyle = {
    "--navbar-background": navbar.backgroundColor || "#FFFFFF",
    "--navbar-text": navbar.textColor || "#1F2937",
    "--navbar-active": navbar.activeTextColor || "#1F5C45",
    "--navbar-hover": navbar.hoverBackgroundColor || "#E8F1EC",
    "--navbar-border": navbar.borderColor || "#E5E7EB",
  } as CSSProperties;

  const isNavItemActive = (href: string) => {
    if (!href || !href.startsWith("/")) {
      return false;
    }

    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>, value: string) => {
    event.preventDefault();

    const query = value.trim();

    if (!query) {
      router.push("/shop");
      return;
    }

    router.push(`/shop?search=${encodeURIComponent(query)}`);

    setIsMobileMenuOpen(false);
  };
  const handleSuggestionSelect = (
    suggestion: ProductSuggestion | BrandSuggestion | CategorySuggestion
  ) => {
    setIsMobileMenuOpen(false);

    if (suggestion.type === "product") {
      setDesktopSearch(suggestion.name);
      setMobileSearch(suggestion.name);

      router.push(`/shop?search=${encodeURIComponent(suggestion.name)}`);

      return;
    }

    if (suggestion.type === "brand") {
      setDesktopSearch(suggestion.name);
      setMobileSearch(suggestion.name);

      router.push(`/shop?brand=${encodeURIComponent(suggestion.slug)}`);

      return;
    }

    setDesktopSearch(suggestion.name);
    setMobileSearch(suggestion.name);

    router.push(`/shop?category=${encodeURIComponent(suggestion.slug)}`);
  };
  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const closeAccountMenu = () => {
    setIsAccountMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      await logout();

      dispatch(baseApi.util.resetApiState());

      setIsAccountMenuOpen(false);
      setIsMobileMenuOpen(false);

      router.push("/");
    } catch (error) {
      console.error("LOGOUT FAILED:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Navbar                                                             */}
      {/* ------------------------------------------------------------------ */}

      <header
        style={{
          ...navbarStyle,
          backgroundColor: "var(--navbar-background)",
          borderColor: "var(--navbar-border)",
        }}
        className="sticky top-0 z-50 border-b backdrop-blur"
      >
        <DesktopNavbar
          general={general}
          navbar={navbar}
          navigationItems={navigationItems}
          pathname={pathname}
          isNavItemActive={isNavItemActive}
          desktopSearch={desktopSearch}
          setDesktopSearch={setDesktopSearch}
          handleSearch={handleSearch}
          user={user}
          isLoading={isLoading}
          isAccountMenuOpen={isAccountMenuOpen}
          setIsAccountMenuOpen={setIsAccountMenuOpen}
          closeAccountMenu={closeAccountMenu}
          handleLogout={handleLogout}
          isLoggingOut={isLoggingOut}
          itemCount={itemCount}
          wishlistItemCount={wishlistItemCount}
          fallbackLogo={FALLBACK_LOGO}
          onSuggestionSelect={handleSuggestionSelect}
        />

        <MobileNavbar
          general={general}
          navbar={navbar}
          navigationItems={navigationItems}
          isNavItemActive={isNavItemActive}
          mobileSearch={mobileSearch}
          setMobileSearch={setMobileSearch}
          handleSearch={handleSearch}
          user={user}
          isLoading={isLoading}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          closeMobileMenu={closeMobileMenu}
          handleLogout={handleLogout}
          isLoggingOut={isLoggingOut}
          itemCount={itemCount}
          wishlistItemCount={wishlistItemCount}
          onSuggestionSelect={handleSuggestionSelect}
          fallbackLogo={FALLBACK_LOGO}
        />
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Mobile Drawer                                                      */}
      {/* ------------------------------------------------------------------ */}

      <MobileMenu
        isOpen={isMobileMenuOpen}
        navbar={navbar}
        navigationItems={navigationItems}
        isNavItemActive={isNavItemActive}
        user={user}
        isLoading={isLoading}
        itemCount={itemCount}
        wishlistItemCount={wishlistItemCount}
        closeMobileMenu={closeMobileMenu}
        handleLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />
    </>
  );
}
