'use client';

import Image from 'next/image';
import { CalendarDays, FileImage, Folder, MoreVertical, Play } from 'lucide-react';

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

const getDimensions = (media: AdminMedia): string => {
  if (media.width && media.height) {
    return `${media.width} × ${media.height}`;
  }

  return formatBytes(media.bytes);
};

export default function MediaCard({ media, onSelect, onView }: MediaCardProps) {
  const isImage = media.resourceType === 'image';
  const isVideo = media.resourceType === 'video';

  const uploadedByName =
    typeof media.uploadedBy === 'string'
      ? null
      : media.uploadedBy.name || media.uploadedBy.email || null;

  const folderName = media.folder?.name || 'Unknown folder';

  const mediaTitle = media.altText || media.publicId || 'Untitled media';

  const handleView = () => {
    onView?.(media);
  };

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Preview */}
      <button
        type="button"
        onClick={handleView}
        aria-label={`View ${mediaTitle}`}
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
          <div className="flex h-full items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-[#6F8075]">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]">
                <Play size={24} fill="currentColor" />
              </span>

              <span className="text-xs font-semibold">Video</span>
            </div>
          </div>
        )}

        {/* Format */}
        <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
          {media.format}
        </span>

        {/* Resource type */}
        <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#1F5C45] shadow-sm backdrop-blur-sm">
          {isVideo ? <Play size={13} fill="currentColor" /> : <FileImage size={14} />}
        </span>

        {/* Hover overlay */}
        <div className="pointer-events-none absolute inset-0 bg-black/0 transition duration-200 group-hover:bg-black/5" />
      </button>

      {/* Information */}
      <div className="space-y-3 p-3.5">
        {/* Title / public ID */}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#263A31]" title={mediaTitle}>
            {mediaTitle}
          </p>

          <p className="mt-1 truncate text-[11px] text-[#8A9990]" title={media.publicId}>
            {media.publicId}
          </p>
        </div>

        {/* Folder */}
        <div
          className="flex min-w-0 items-center gap-1.5 text-[11px] text-[#6F8075]"
          title={folderName}
        >
          <Folder size={13} className="shrink-0 text-[#1F5C45]" />

          <span className="truncate">{folderName}</span>
        </div>

        {/* Metadata */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#8A9990]">
          <span className="truncate">{getDimensions(media)}</span>

          {formatDate(media.createdAt) && (
            <span className="flex shrink-0 items-center gap-1">
              <CalendarDays size={12} />
              {formatDate(media.createdAt)}
            </span>
          )}
        </div>

        {/* Uploaded by */}
        {uploadedByName && (
          <p className="truncate text-[11px] text-[#8A9990]" title={uploadedByName}>
            Uploaded by {uploadedByName}
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 border-t border-[#E8ECE9] pt-3">
          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(media)}
              className="flex-1 rounded-lg bg-[#E8F1EC] px-3 py-2 text-xs font-semibold text-[#1F5C45] transition hover:bg-[#DCEBE2] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
            >
              Select
            </button>
          )}

          <button
            type="button"
            onClick={handleView}
            aria-label="Open media actions"
            className="rounded-lg border border-[#DDE4DF] p-2 text-[#6F8075] transition hover:bg-[#F7F9F7] hover:text-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
          >
            <MoreVertical size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
