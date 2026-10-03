"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";

import { useStorefrontSettings } from "@/providers/StorefrontSettingsProvider";
import { useAppDispatch } from "@/store/hooks";
import { baseApi } from "@/store/api/baseApi";

import { useWishlist } from "@/features/wishlist/hooks/useWishlist";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/hooks/useCart";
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
      router.push("/search");
      return;
    }

    router.push(`/search?q=${encodeURIComponent(query)}`);

    setIsMobileMenuOpen(false);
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

  const renderSearchBar = (value: string, onChange: (value: string) => void, mobile = false) => (
    <form
      onSubmit={(event) => handleSearch(event, value)}
      className={mobile ? "flex w-full items-center" : "flex min-w-0 flex-1 items-center"}
    >
      <div
        className="
          flex w-full items-center
          rounded-full
          border
          px-4
          transition
          focus-within:ring-2
        "
        style={{
          borderColor: "var(--navbar-border)",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Search
          size={mobile ? 19 : 20}
          strokeWidth={1.8}
          className="shrink-0"
          style={{
            color: "var(--navbar-text)",
          }}
        />

        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search products, brands..."
          aria-label="Search products and brands"
          className="
            h-10
            min-w-0
            flex-1
            border-0
            bg-transparent
            px-3
            text-sm
            outline-none
            placeholder:text-stone-400
          "
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="
              flex
              h-7
              w-7
              shrink-0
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
            <X size={15} />
          </button>
        )}
      </div>
    </form>
  );

  return (
    <header
      style={{
        ...navbarStyle,
        backgroundColor: "var(--navbar-background)",
        borderColor: "var(--navbar-border)",
      }}
      className="sticky top-0 z-50 border-b backdrop-blur"
    >
      {/* =========================================================
          DESKTOP NAVBAR
      ========================================================= */}
      <div className="mx-auto hidden max-w-7xl lg:block">
        {/* -------------------------------------------------------
            TOP ROW
        ------------------------------------------------------- */}
        <div className="flex h-[76px] items-center gap-6 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="shrink-0"
            aria-label={`${general.storeName} home`}
          >
            <Image
              src={navbar.logo?.url || FALLBACK_LOGO}
              alt={navbar.logo?.alt || general.storeName}
              width={140}
              height={40}
              priority
              className="h-10 w-auto object-contain"
            />
          </Link>

          {/* Flexible Search */}
          <div className="min-w-0 flex-1">{renderSearchBar(desktopSearch, setDesktopSearch)}</div>

          {/* Desktop Actions */}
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

        {/* -------------------------------------------------------
            DESKTOP NAVIGATION ROW
        ------------------------------------------------------- */}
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

      {/* =========================================================
          MOBILE NAVBAR
      ========================================================= */}
      <div className="lg:hidden">
        {/* -------------------------------------------------------
            MOBILE TOP ROW
        ------------------------------------------------------- */}
        <div className="flex h-16 items-center gap-3 px-4">
          {/* Logo */}
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="shrink-0"
            aria-label={`${general.storeName} home`}
          >
            <Image
              src={navbar.logo?.url || FALLBACK_LOGO}
              alt={navbar.logo?.alt || general.storeName}
              width={120}
              height={36}
              priority
              className="h-9 w-auto object-contain"
            />
          </Link>

          {/* Mobile Search */}
          <div className="min-w-0 flex-1">
            {renderSearchBar(mobileSearch, setMobileSearch, true)}
          </div>

          {/* Three-dot menu */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((current) => !current)}
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            className="
              flex
              h-10
              w-10
              shrink-0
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
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* -------------------------------------------------------
            MOBILE MENU
        ------------------------------------------------------- */}
        {isMobileMenuOpen && (
          <div
            className="
              border-t
              px-4
              pb-5
              pt-3
            "
            style={{
              borderColor: "var(--navbar-border)",
              backgroundColor: "var(--navbar-background)",
            }}
          >
            {/* Navigation */}
            {navbar.isEnabled && navigationItems.length > 0 && (
              <nav aria-label="Mobile navigation" className="space-y-1">
                {navigationItems.map((item) => {
                  const active = isNavItemActive(item.href);

                  return (
                    <Link
                      key={item._id || `${item.href}-${item.sortOrder}-${item.label}`}
                      href={item.href}
                      target={item.openInNewTab ? "_blank" : undefined}
                      rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                      onClick={closeMobileMenu}
                      className="
                        block
                        rounded-lg
                        px-3
                        py-3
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
            )}

            {/* Divider */}
            <div
              className="my-3 border-t"
              style={{
                borderColor: "var(--navbar-border)",
              }}
            />

            {/* Mobile Actions */}
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/wishlist"
                onClick={closeMobileMenu}
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                  rounded-lg
                  px-3
                  py-3
                  text-sm
                  font-medium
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
                <Heart size={18} />

                <span>Wishlist</span>

                {wishlistItemCount > 0 && (
                  <span
                    className="
                      flex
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

              <Link
                href="/cart"
                onClick={closeMobileMenu}
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                  rounded-lg
                  px-3
                  py-3
                  text-sm
                  font-medium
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
                <ShoppingCart size={18} />

                <span>Cart</span>

                {itemCount > 0 && (
                  <span
                    className="
                      flex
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
            </div>

            {/* Mobile Account */}
            <div className="mt-2">
              {isLoading ? (
                <div
                  className="h-12 w-full animate-pulse rounded-lg"
                  style={{
                    backgroundColor: "var(--navbar-hover)",
                  }}
                />
              ) : user ? (
                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: "var(--navbar-border)",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="
                        flex
                        h-10
                        w-10
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        text-white
                      "
                      style={{
                        backgroundColor: "var(--color-primary)",
                      }}
                    >
                      <User size={18} />
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {user.name || user.email || "My Account"}
                      </p>

                      {user.email && (
                        <p className="truncate text-xs text-stone-500">{user.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 space-y-1">
                    <Link
                      href="/profile"
                      onClick={closeMobileMenu}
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
                      onClick={closeMobileMenu}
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
                      onClick={closeMobileMenu}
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
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="
                      rounded-lg
                      border
                      px-3
                      py-3
                      text-center
                      text-sm
                      font-medium
                      transition
                    "
                    style={{
                      borderColor: "var(--navbar-border)",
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
                    onClick={closeMobileMenu}
                    className="
                      rounded-lg
                      px-3
                      py-3
                      text-center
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
        )}
      </div>
    </header>
  );
}
