'use client';

import MediaCard from './MediaCard';
import MediaCompactCard from './MediaCompactCard';
import MediaListItem from './MediaListItem';

import type { AdminMedia, MediaViewMode } from '../types/media.types';

interface MediaGridProps {
  mediaItems: AdminMedia[];
  viewMode: MediaViewMode;
  onSelect?: (media: AdminMedia) => void;
  onView?: (media: AdminMedia) => void;
}

export default function MediaGrid({ mediaItems, viewMode, onSelect, onView }: MediaGridProps) {
  if (mediaItems.length === 0) {
    return null;
  }

  if (viewMode === 'compact') {
    return (
      <section
        aria-label="Media gallery"
        className="
          grid
          grid-cols-1
          gap-3
          md:grid-cols-2
        "
      >
        {mediaItems.map((media) => (
          <MediaCompactCard key={media._id} media={media} onSelect={onSelect} onView={onView} />
        ))}
      </section>
    );
  }

  if (viewMode === 'list') {
    return (
      <section aria-label="Media list" className="flex flex-col gap-2">
        {mediaItems.map((media) => (
          <MediaListItem key={media._id} media={media} onSelect={onSelect} onView={onView} />
        ))}
      </section>
    );
  }

  return (
    <section
      aria-label="Media gallery"
      className="
        grid
        grid-cols-2
        gap-3
        sm:grid-cols-3
        sm:gap-4
        lg:grid-cols-4
        xl:grid-cols-5
        2xl:grid-cols-6
      "
    >
      {mediaItems.map((media) => (
        <MediaCard key={media._id} media={media} onSelect={onSelect} onView={onView} />
      ))}
    </section>
  );
}
