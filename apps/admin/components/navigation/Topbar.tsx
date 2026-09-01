'use client';

import { Bell, Menu, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

import { getCurrentUser } from '@/features/auth/services/auth.service';
import type { AuthUser } from '@/features/auth/types/auth.types';

interface TopbarProps {
  onMenuClick?: () => void;
}

const getInitials = (name: string): string => {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return 'A';
  }

  const parts = trimmedName.split(/\s+/).filter(Boolean);

  if (parts.length === 1) {
    return parts[0].slice(0, 1).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function Topbar({ onMenuClick }: TopbarProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadCurrentUser = async () => {
      try {
        const response = await getCurrentUser();

        if (cancelled) {
          return;
        }

        setUser(response.data.user);
      } catch {
        if (cancelled) {
          return;
        }

        setUser(null);
      } finally {
        if (!cancelled) {
          setIsLoadingUser(false);
        }
      }
    };

    void loadCurrentUser();

    return () => {
      cancelled = true;
    };
  }, []);

  const displayName = user?.name || 'Admin';
  const displayEmail = user?.email || 'Administrator';
  const initials = getInitials(displayName);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center border-b border-[#E1E7E2] bg-white/95 px-4 backdrop-blur sm:px-6">
      {/* Mobile menu */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open sidebar"
        className="mr-3 rounded-lg p-2 text-[#5F7167] transition hover:bg-[#F4F6F4] hover:text-[#164536] lg:hidden"
      >
        <Menu size={21} />
      </button>

      {/* Search */}
      <div className="hidden max-w-md flex-1 md:block">
        <label className="relative block">
          <span className="sr-only">Search admin dashboard</span>

          <Search
            aria-hidden="true"
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA69F]"
          />

          <input
            type="search"
            placeholder="Search..."
            className="h-10 w-full rounded-xl border border-[#E1E7E2] bg-[#F8FAF8] pl-10 pr-4 text-sm text-[#263A31] outline-none placeholder:text-[#9AA69F] transition focus:border-[#1F5C45] focus:bg-white focus:ring-2 focus:ring-[#1F5C45]/10"
          />
        </label>
      </div>

      {/* Right actions */}
      <div className="ml-auto flex items-center gap-2">
        {/* Mobile search */}
        <button
          type="button"
          aria-label="Search"
          className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#164536] md:hidden"
        >
          <Search size={19} />
        </button>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#164536]"
        >
          <Bell size={19} />

          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#B9827D] ring-2 ring-white"
          />
        </button>

        {/* Divider */}
        <div aria-hidden="true" className="mx-1 hidden h-7 w-px bg-[#E1E7E2] sm:block" />

        {/* Admin profile */}
        <button
          type="button"
          aria-label="Open admin profile menu"
          className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition hover:bg-[#F7F9F7]"
        >
          {isLoadingUser ? (
            <>
              <div className="h-9 w-9 animate-pulse rounded-full bg-[#E8ECE9]" />

              <div className="hidden min-w-0 space-y-1.5 sm:block">
                <div className="h-3.5 w-24 animate-pulse rounded bg-[#E8ECE9]" />

                <div className="h-2.5 w-20 animate-pulse rounded bg-[#EEF1EF]" />
              </div>
            </>
          ) : (
            <>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8F1EC] text-sm font-bold text-[#1F5C45]">
                {initials}
              </div>

              <div className="hidden min-w-0 sm:block">
                <p className="max-w-32 truncate text-sm font-semibold text-[#263A31]">
                  {displayName}
                </p>

                <p className="max-w-40 truncate text-[11px] text-[#8A9990]">{displayEmail}</p>
              </div>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
