"use client";

import { useStorefrontSettings } from "@/providers/StorefrontSettingsProvider";

export default function AnnouncementBar() {
  const { general } = useStorefrontSettings();
  const announcementBar = general.announcementBar;

  if (!announcementBar.isEnabled || !announcementBar.message) {
    return null;
  }

  return (
    <div className="bg-[var(--color-secondary)] px-4 py-2 text-center text-sm text-white">
      {announcementBar.href ? (
        <a
          href={announcementBar.href}
          className="font-medium transition hover:text-[var(--color-accent)]"
        >
          {announcementBar.message}
        </a>
      ) : (
        <span>{announcementBar.message}</span>
      )}
    </div>
  );
}
