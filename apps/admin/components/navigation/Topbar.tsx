'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, LogOut, Menu, Search, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { useAdminAuth } from '@/features/auth/context/AdminAuthContext';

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
  const router = useRouter();

  const { user, isLoading, logout } = useAdminAuth();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const displayName = user?.name || 'Admin';
  const displayEmail = user?.email || 'Administrator';
  const initials = getInitials(displayName);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProfileOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isProfileOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
      await logout();

      setIsProfileOpen(false);

      toast.success('Logged out successfully.');

      router.replace('/login');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to logout. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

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
        <div ref={profileRef} className="relative">
          <button
            type="button"
            aria-label="Open admin profile menu"
            aria-haspopup="menu"
            aria-expanded={isProfileOpen}
            onClick={() => setIsProfileOpen((current) => !current)}
            className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition hover:bg-[#F7F9F7]"
          >
            {isLoading ? (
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

                <ChevronDown
                  size={16}
                  className={[
                    'hidden text-[#84938A] transition-transform sm:block',
                    isProfileOpen ? 'rotate-180' : '',
                  ].join(' ')}
                />
              </>
            )}
          </button>

          {/* Profile dropdown */}
          {isProfileOpen && !isLoading && (
            <div
              role="menu"
              aria-label="Admin profile menu"
              className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-[#E1E7E2] bg-white shadow-lg shadow-[#164536]/10"
            >
              {/* Profile header */}
              <div className="border-b border-[#E8ECE9] px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F1EC] text-sm font-bold text-[#1F5C45]">
                    {initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#263A31]">{displayName}</p>

                    <p className="truncate text-xs text-[#8A9990]">{displayEmail}</p>
                  </div>
                </div>
              </div>

              {/* Menu items */}
              <div className="p-2">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsProfileOpen(false);
                    router.push('/profile');
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#5F7167] transition hover:bg-[#F7F9F7] hover:text-[#164536]"
                >
                  <User size={17} />

                  <span>Profile</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#B9827D] transition hover:bg-[#F6E9E7] hover:text-[#9E6B67] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut size={17} />

                  <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
