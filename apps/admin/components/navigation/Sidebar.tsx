'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';

import { ADMIN_NAVIGATION } from './AdminNavigation';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      <aside
        className={[
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#E1E7E2] bg-white',
          'transition-transform duration-200 ease-in-out',
          'lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E8ECE9] px-5">
          <Link href="/dashboard" onClick={onClose} className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F5C45] text-sm font-bold text-white">
              N
            </div>

            <div>
              <p className="text-base font-bold tracking-tight text-[#164536]">Niirola</p>

              <p className="text-[10px] font-medium uppercase tracking-wider text-[#8A9990]">
                Admin
              </p>
            </div>
          </Link>

          {/* Mobile close */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#164536] lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-5">
          <div className="space-y-6">
            {ADMIN_NAVIGATION.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#9AA69F]">
                  {group.label}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        aria-current={active ? 'page' : undefined}
                        className={[
                          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                          'transition-colors duration-150',
                          active
                            ? 'bg-[#E8F1EC] text-[#1F5C45]'
                            : 'text-[#5F7167] hover:bg-[#F7F9F7] hover:text-[#164536]',
                        ].join(' ')}
                      >
                        <Icon
                          size={18}
                          strokeWidth={active ? 2.2 : 1.9}
                          className={
                            active ? 'text-[#1F5C45]' : 'text-[#84938A] group-hover:text-[#1F5C45]'
                          }
                        />

                        <span className="min-w-0 flex-1 truncate">{item.label}</span>

                        {item.badge && (
                          <span className="rounded-full bg-[#F4EEDF] px-2 py-0.5 text-[10px] font-semibold text-[#9E7D4C]">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </nav>

        {/* Bottom */}
        <div className="shrink-0 border-t border-[#E8ECE9] p-3">
          <div className="rounded-xl bg-[#F7F9F7] px-3 py-3">
            <p className="text-xs font-semibold text-[#164536]">Niirola Admin</p>

            <p className="mt-0.5 text-[11px] text-[#8A9990]">Store management panel</p>
          </div>
        </div>
      </aside>
    </>
  );
}
