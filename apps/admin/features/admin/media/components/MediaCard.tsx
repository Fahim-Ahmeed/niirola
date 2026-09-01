'use client';

import Image from 'next/image';
import { MoreVertical, Play } from 'lucide-react';

import type { AdminMedia } from '../types/media.types';

interface MediaCardProps {
  media: AdminMedia;
  onSelect?: (media: AdminMedia) => void;
  onView?: (media: AdminMedia) => void;
}

const formatBytes = (bytes: number): string => {
  if (bytes === 0) {
    return '0 Bytes';
  }

  const units = ['Bytes', 'KB', 'MB', 'GB'];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  const safeIndex = Math.min(index, units.length - 1);
  const value = bytes / Math.pow(1024, safeIndex);

  return `${value.toFixed(value >= 10 || safeIndex === 0 ? 0 : 1)} ${units[safeIndex]}`;
};

const formatDate = (date: string): string => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '';
  }

  return parsedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export default function MediaCard({ media, onSelect, onView }: MediaCardProps) {
  const isImage = media.resourceType === 'image';

  const uploadedByName =
    typeof media.uploadedBy === 'string' ? null : media.uploadedBy.name || media.uploadedBy.email;

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      {/* Preview */}
      <button
        type="button"
        onClick={() => onView?.(media)}
        className="relative block aspect-square w-full overflow-hidden bg-[#F4F6F4] text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#1F5C45]/30"
      >
        {isImage ? (
          <Image
            src={media.secureUrl}
            alt={media.altText || 'Media asset'}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#6F8075]">
            <div className="flex flex-col items-center gap-2">
              <Play size={28} />
              <span className="text-xs font-medium">Video</span>
            </div>
          </div>
        )}

        <div className="absolute left-3 top-3 rounded-full bg-black/55 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
          {media.format}
        </div>
      </button>

      {/* Information */}
      <div className="space-y-3 p-3.5">
        <div className="min-w-0">
          <p
            className="truncate text-sm font-medium text-[#263A31]"
            title={media.altText || media.publicId}
          >
            {media.altText || 'Untitled media'}
          </p>

          <p className="mt-1 truncate text-xs text-[#8A9990]" title={media.publicId}>
            {media.publicId}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#8A9990]">
          <span>
            {media.width && media.height
              ? `${media.width} × ${media.height}`
              : formatBytes(media.bytes)}
          </span>

          <span>{formatDate(media.createdAt)}</span>
        </div>

        {uploadedByName && (
          <p className="truncate text-[11px] text-[#8A9990]">Uploaded by {uploadedByName}</p>
        )}

        <div className="flex items-center gap-2 border-t border-[#E8ECE9] pt-3">
          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(media)}
              className="flex-1 rounded-lg bg-[#E8F1EC] px-3 py-2 text-xs font-semibold text-[#1F5C45] transition hover:bg-[#DCEBE2]"
            >
              Select
            </button>
          )}

          <button
            type="button"
            onClick={() => onView?.(media)}
            aria-label="View media details"
            className="rounded-lg border border-[#DDE4DF] p-2 text-[#6F8075] transition hover:bg-[#F7F9F7] hover:text-[#164536]"
          >
            <MoreVertical size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
