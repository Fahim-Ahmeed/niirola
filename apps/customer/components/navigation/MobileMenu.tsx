"use client";

import Link from "next/link";
import {
  Grid2X2,
  Heart,
  Home,
  LogIn,
  MapPin,
  Menu,
  Package,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
  User,
  UserPlus,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo } from "react";

interface MobileMenuProps {
  isOpen: boolean;

  navbar: {
    isEnabled: boolean;
    backgroundColor?: string;
    textColor?: string;
    activeTextColor?: string;
    hoverBackgroundColor?: string;
    borderColor?: string;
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

  user: {
    name?: string | null;
    email?: string | null;
  } | null;

  isLoading: boolean;

  itemCount: number;
  wishlistItemCount: number;

  closeMobileMenu: () => void;

  handleLogout: () => void | Promise<void>;
  isLoggingOut: boolean;
}

type MobileNavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  openInNewTab?: boolean;
};

const coreNavigationItems: MobileNavigationItem[] = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Shop",
    href: "/shop",
    icon: ShoppingBag,
  },
  {
    label: "Categories",
    href: "/categories",
    icon: Grid2X2,
  },
  {
    label: "Brands",
    href: "/brands",
    icon: Tag,
  },
  {
    label: "Bundles",
    href: "/bundles",
    icon: Package,
  },
];

export default function MobileMenu({
  isOpen,
  navbar,
  navigationItems,
  isNavItemActive,
  user,
  isLoading,
  itemCount,
  wishlistItemCount,
  closeMobileMenu,
  handleLogout,
  isLoggingOut,
}: MobileMenuProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    };

    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeMobileMenu]);

  const navigation = useMemo<MobileNavigationItem[]>(() => {
    const result: MobileNavigationItem[] = [];
    const existingHrefs = new Set<string>();

    const addItem = (item: MobileNavigationItem) => {
      const normalizedHref = item.href.trim();

      if (!normalizedHref || existingHrefs.has(normalizedHref)) {
        return;
      }

      existingHrefs.add(normalizedHref);
      result.push({
        ...item,
        href: normalizedHref,
      });
    };

    /*
     * Keep the important storefront navigation available even if
     * an item has not been configured from the admin panel.
     */
    coreNavigationItems.forEach(addItem);

    /*
     * Add additional visible navigation items configured
     * from the storefront navbar settings.
     */
    navigationItems
      .filter((item) => item.isVisible)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .forEach((item) => {
        addItem({
          label: item.label,
          href: item.href,
          icon: Store,
          openInNewTab: item.openInNewTab,
        });
      });

    return result;
  }, [navigationItems]);

  const backgroundColor = navbar.backgroundColor || "#FFFFFF";
  const textColor = navbar.textColor || "#121212";
  const activeTextColor = navbar.activeTextColor || "#1F5C45";
  const hoverBackgroundColor = navbar.hoverBackgroundColor || "#E8F1EC";
  const borderColor = navbar.borderColor || "#E5E7EB";

  const drawerStyle = {
    backgroundColor,
    color: textColor,
    borderColor,
  };

  const getInitials = () => {
    const name = user?.name?.trim();

    if (name) {
      return name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");
    }

    const email = user?.email?.trim();

    if (email) {
      return email.charAt(0).toUpperCase();
    }

    return "U";
  };

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Backdrop                                                           */}
      {/* ------------------------------------------------------------------ */}

      <div
        aria-hidden={!isOpen}
        className={`
          fixed inset-0 z-[90]
          bg-black/40
          transition-opacity duration-300
          lg:hidden
          ${isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}
        `}
        onClick={closeMobileMenu}
      />

      {/* ------------------------------------------------------------------ */}
      {/* Drawer                                                             */}
      {/* ------------------------------------------------------------------ */}

      <aside
        id="mobile-navigation-drawer"
        aria-label="Mobile navigation"
        aria-hidden={!isOpen}
        className={`
          fixed right-0 top-0 z-[100]
          flex h-[100dvh] w-[min(86vw,380px)] flex-col
          overflow-hidden
          border-l
          shadow-2xl
          transition-transform duration-300 ease-out
          lg:hidden
          ${isOpen ? "translate-x-0" : "translate-x-full"}
        `}
        style={drawerStyle}
      >
        {/* ---------------------------------------------------------------- */}
        {/* Drawer Header                                                    */}
        {/* ---------------------------------------------------------------- */}

        <div
          className="flex h-16 shrink-0 items-center justify-between border-b px-4"
          style={{
            borderColor,
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full"
              style={{
                backgroundColor: hoverBackgroundColor,
                color: activeTextColor,
              }}
            >
              <Menu size={18} strokeWidth={2} />
            </div>

            <div>
              <p className="text-sm font-semibold" style={{ color: textColor }}>
                Menu
              </p>

              <p
                className="text-[11px]"
                style={{
                  color: textColor,
                  opacity: 0.55,
                }}
              >
                Explore Niroola
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="
              flex h-9 w-9 items-center justify-center
              rounded-full
              transition-colors duration-200
            "
            style={{
              color: textColor,
            }}
            onMouseEnter={(event) => {
              event.currentTarget.style.backgroundColor = hoverBackgroundColor;
              event.currentTarget.style.color = activeTextColor;
            }}
            onMouseLeave={(event) => {
              event.currentTarget.style.backgroundColor = "transparent";
              event.currentTarget.style.color = textColor;
            }}
          >
            <X size={21} strokeWidth={1.9} />
          </button>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Scrollable Content                                               */}
        {/* ---------------------------------------------------------------- */}

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* -------------------------------------------------------------- */}
          {/* Primary Navigation                                             */}
          {/* -------------------------------------------------------------- */}

          <section className="px-3 py-4">
            <p
              className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{
                color: textColor,
                opacity: 0.45,
              }}
            >
              Navigation
            </p>

            <nav aria-label="Primary navigation">
              <div className="space-y-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      target={item.openInNewTab ? "_blank" : undefined}
                      rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                      onClick={closeMobileMenu}
                      aria-current={active ? "page" : undefined}
                      className="
                        group
                        flex min-h-11 items-center gap-3
                        rounded-xl px-3
                        text-sm font-medium
                        transition-all duration-200
                      "
                      style={{
                        backgroundColor: active ? hoverBackgroundColor : "transparent",
                        color: active ? activeTextColor : textColor,
                      }}
                      onMouseEnter={(event) => {
                        if (!active) {
                          event.currentTarget.style.backgroundColor = hoverBackgroundColor;
                          event.currentTarget.style.color = activeTextColor;
                        }
                      }}
                      onMouseLeave={(event) => {
                        if (!active) {
                          event.currentTarget.style.backgroundColor = "transparent";
                          event.currentTarget.style.color = textColor;
                        }
                      }}
                    >
                      <span
                        className="
                          flex h-8 w-8 shrink-0
                          items-center justify-center
                          rounded-lg
                          transition-colors duration-200
                        "
                        style={{
                          backgroundColor: active ? backgroundColor : "transparent",
                          color: active ? activeTextColor : textColor,
                          opacity: active ? 1 : 0.75,
                        }}
                      >
                        <Icon size={17} strokeWidth={active ? 2.1 : 1.8} />
                      </span>

                      <span className="min-w-0 flex-1 truncate">{item.label}</span>

                      {active && (
                        <span
                          className="h-5 w-1 rounded-full"
                          style={{
                            backgroundColor: activeTextColor,
                          }}
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </nav>
          </section>

          {/* -------------------------------------------------------------- */}
          {/* Shopping Section                                                */}
          {/* -------------------------------------------------------------- */}

          <section
            className="border-t px-3 py-4"
            style={{
              borderColor,
            }}
          >
            <p
              className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{
                color: textColor,
                opacity: 0.45,
              }}
            >
              Shopping
            </p>

            <div className="space-y-1">
              <Link
                href="/wishlist"
                onClick={closeMobileMenu}
                className="
                  flex min-h-11 items-center gap-3
                  rounded-xl px-3
                  text-sm font-medium
                  transition-colors duration-200
                "
                style={{
                  color: textColor,
                }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.backgroundColor = hoverBackgroundColor;
                  event.currentTarget.style.color = activeTextColor;
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.backgroundColor = "transparent";
                  event.currentTarget.style.color = textColor;
                }}
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{
                    color: activeTextColor,
                  }}
                >
                  <Heart size={18} strokeWidth={1.8} />
                </span>

                <span className="flex-1">Wishlist</span>

                {wishlistItemCount > 0 && (
                  <span
                    className="
                      flex min-w-6 items-center justify-center
                      rounded-full px-1.5
                      text-[11px] font-semibold
                    "
                    style={{
                      backgroundColor: hoverBackgroundColor,
                      color: activeTextColor,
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
                  flex min-h-11 items-center gap-3
                  rounded-xl px-3
                  text-sm font-medium
                  transition-colors duration-200
                "
                style={{
                  color: textColor,
                }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.backgroundColor = hoverBackgroundColor;
                  event.currentTarget.style.color = activeTextColor;
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.backgroundColor = "transparent";
                  event.currentTarget.style.color = textColor;
                }}
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{
                    color: activeTextColor,
                  }}
                >
                  <ShoppingCart size={18} strokeWidth={1.8} />
                </span>

                <span className="flex-1">Cart</span>

                {itemCount > 0 && (
                  <span
                    className="
                      flex min-w-6 items-center justify-center
                      rounded-full px-1.5
                      text-[11px] font-semibold
                    "
                    style={{
                      backgroundColor: hoverBackgroundColor,
                      color: activeTextColor,
                    }}
                  >
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </Link>
            </div>
          </section>

          {/* -------------------------------------------------------------- */}
          {/* Account Section                                                 */}
          {/* -------------------------------------------------------------- */}

          <section
            className="border-t px-3 py-4"
            style={{
              borderColor,
            }}
          >
            <p
              className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{
                color: textColor,
                opacity: 0.45,
              }}
            >
              Account
            </p>

            {isLoading ? (
              <div className="space-y-2 px-2">
                <div
                  className="h-11 animate-pulse rounded-xl"
                  style={{
                    backgroundColor: hoverBackgroundColor,
                  }}
                />

                <div
                  className="h-11 animate-pulse rounded-xl"
                  style={{
                    backgroundColor: hoverBackgroundColor,
                  }}
                />
              </div>
            ) : user ? (
              <div className="space-y-1">
                {/* User summary */}
                <div
                  className="mb-2 flex items-center gap-3 rounded-xl px-3 py-3"
                  style={{
                    backgroundColor: hoverBackgroundColor,
                  }}
                >
                  <div
                    className="
                      flex h-9 w-9 shrink-0
                      items-center justify-center
                      rounded-full
                      text-xs font-semibold
                    "
                    style={{
                      backgroundColor: activeTextColor,
                      color: "#FFFFFF",
                    }}
                  >
                    {getInitials()}
                  </div>

                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-semibold"
                      style={{
                        color: textColor,
                      }}
                    >
                      {user.name || "My Account"}
                    </p>

                    {user.email && (
                      <p
                        className="truncate text-[11px]"
                        style={{
                          color: textColor,
                          opacity: 0.55,
                        }}
                      >
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>

                <Link
                  href="/profile"
                  onClick={closeMobileMenu}
                  className="
                    flex min-h-11 items-center gap-3
                    rounded-xl px-3
                    text-sm font-medium
                    transition-colors duration-200
                  "
                  style={{
                    color: textColor,
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = hoverBackgroundColor;
                    event.currentTarget.style.color = activeTextColor;
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = "transparent";
                    event.currentTarget.style.color = textColor;
                  }}
                >
                  <User size={18} strokeWidth={1.8} />
                  <span>Profile</span>
                </Link>

                <Link
                  href="/orders"
                  onClick={closeMobileMenu}
                  className="
                    flex min-h-11 items-center gap-3
                    rounded-xl px-3
                    text-sm font-medium
                    transition-colors duration-200
                  "
                  style={{
                    color: textColor,
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = hoverBackgroundColor;
                    event.currentTarget.style.color = activeTextColor;
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = "transparent";
                    event.currentTarget.style.color = textColor;
                  }}
                >
                  <Package size={18} strokeWidth={1.8} />
                  <span>Orders</span>
                </Link>

                <Link
                  href="/address"
                  onClick={closeMobileMenu}
                  className="
                    flex min-h-11 items-center gap-3
                    rounded-xl px-3
                    text-sm font-medium
                    transition-colors duration-200
                  "
                  style={{
                    color: textColor,
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = hoverBackgroundColor;
                    event.currentTarget.style.color = activeTextColor;
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = "transparent";
                    event.currentTarget.style.color = textColor;
                  }}
                >
                  <MapPin size={18} strokeWidth={1.8} />
                  <span>Addresses</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="
                    flex min-h-11 w-full items-center gap-3
                    rounded-xl px-3
                    text-left text-sm font-medium
                    transition-colors duration-200
                    disabled:cursor-not-allowed disabled:opacity-50
                  "
                  style={{
                    color: textColor,
                  }}
                  onMouseEnter={(event) => {
                    if (!isLoggingOut) {
                      event.currentTarget.style.backgroundColor = hoverBackgroundColor;
                      event.currentTarget.style.color = activeTextColor;
                    }
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = "transparent";
                    event.currentTarget.style.color = textColor;
                  }}
                >
                  <LogIn size={18} strokeWidth={1.8} />

                  <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="
                    flex min-h-11 items-center justify-center gap-2
                    rounded-xl px-4
                    text-sm font-semibold
                    transition-colors duration-200
                  "
                  style={{
                    backgroundColor: activeTextColor,
                    color: "#FFFFFF",
                  }}
                >
                  <LogIn size={17} strokeWidth={1.9} />
                  <span>Sign in</span>
                </Link>

                <Link
                  href="/register"
                  onClick={closeMobileMenu}
                  className="
                    flex min-h-11 items-center justify-center gap-2
                    rounded-xl border px-4
                    text-sm font-semibold
                    transition-colors duration-200
                  "
                  style={{
                    borderColor: activeTextColor,
                    color: activeTextColor,
                    backgroundColor: "transparent",
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = hoverBackgroundColor;
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <UserPlus size={17} strokeWidth={1.9} />
                  <span>Create account</span>
                </Link>
              </div>
            )}
          </section>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Drawer Footer                                                    */}
        {/* ---------------------------------------------------------------- */}

        <div
          className="shrink-0 border-t px-4 py-3"
          style={{
            borderColor,
            backgroundColor,
          }}
        >
          <p
            className="text-center text-[10px]"
            style={{
              color: textColor,
              opacity: 0.45,
            }}
          >
            Beauty made simple.
          </p>
        </div>
      </aside>
    </>
  );
}
