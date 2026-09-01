'use client';

import MediaCard from './MediaCard';

import type { AdminMedia } from '../types/media.types';

interface MediaGridProps {
  mediaItems: AdminMedia[];
  onSelect?: (media: AdminMedia) => void;
  onView?: (media: AdminMedia) => void;
}

export default function MediaGrid({ mediaItems, onSelect, onView }: MediaGridProps) {
  return (
    <section
      aria-label="Media library"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    >
      {mediaItems.map((media) => (
        <MediaCard key={media._id} media={media} onSelect={onSelect} onView={onView} />
      ))}
    </section>
  );
}
