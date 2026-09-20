'use client';

import Image from 'next/image';
import { CalendarDays, FileImage, Folder, Play } from 'lucide-react';

import type { AdminMedia } from '../types/media.types';

import { formatDate, getDimensions } from '../utils/media.utils';

interface MediaCompactCardProps {
  media: AdminMedia;
  onSelect?: (media: AdminMedia) => void;
  onView?: (media: AdminMedia) => void;
}

export default function MediaCompactCard({ media, onSelect, onView }: MediaCompactCardProps) {
  const isImage = media.resourceType === 'image';
  const isVideo = media.resourceType === 'video';

  const folderName = media.folder?.name || 'Unknown folder';

  const mediaTitle = media.altText || media.publicId || 'Untitled media';

  const uploadedByName =
    typeof media.uploadedBy === 'string'
      ? null
      : media.uploadedBy.name || media.uploadedBy.email || null;

  const formattedDate = formatDate(media.createdAt);

  return (
    <article
      className="
        group
        flex
        min-w-0
        items-center
        gap-3
        rounded-xl
        border
        border-[#E1E7E2]
        bg-white
        p-2.5
        shadow-sm
        transition
        duration-200
        hover:border-[#CDDAD2]
        hover:shadow-md
      "
    >
      {/* Thumbnail */}
      <button
        type="button"
        onClick={() => onView?.(media)}
        aria-label={`View ${mediaTitle}`}
        className="
          relative
          h-20
          w-20
          shrink-0
          overflow-hidden
          rounded-lg
          bg-[#F4F6F4]
          focus:outline-none
          focus:ring-2
          focus:ring-[#1F5C45]/30
          focus:ring-offset-1
        "
      >
        {isImage ? (
          <Image
            src={media.secureUrl}
            alt={media.altText || 'Media asset'}
            fill
            sizes="80px"
            className="
              object-cover
              transition
              duration-300
              group-hover:scale-105
            "
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-full
                bg-[#E8F1EC]
                text-[#1F5C45]
              "
            >
              <Play size={17} fill="currentColor" />
            </span>
          </div>
        )}

        <span
          className="
            absolute
            bottom-1
            left-1
            rounded
            bg-black/60
            px-1.5
            py-0.5
            text-[9px]
            font-semibold
            uppercase
            tracking-wide
            text-white
          "
        >
          {media.format}
        </span>
      </button>

      {/* Main information */}
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onView?.(media)}
          className="
            block
            max-w-full
            text-left
            focus:outline-none
          "
        >
          <p
            className="
              truncate
              text-sm
              font-semibold
              text-[#263A31]
              hover:text-[#1F5C45]
            "
            title={mediaTitle}
          >
            {mediaTitle}
          </p>

          <p
            className="
              mt-0.5
              truncate
              text-[11px]
              text-[#8A9990]
            "
            title={media.publicId}
          >
            {media.publicId}
          </p>
        </button>

        <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span
            className="
              inline-flex
              min-w-0
              items-center
              gap-1
              text-[11px]
              text-[#6F8075]
            "
            title={folderName}
          >
            <Folder size={12} className="shrink-0 text-[#1F5C45]" />

            <span className="truncate">{folderName}</span>
          </span>

          <span className="text-[11px] text-[#8A9990]">{getDimensions(media)}</span>

          {formattedDate && (
            <span
              className="
                inline-flex
                items-center
                gap-1
                text-[11px]
                text-[#8A9990]
              "
            >
              <CalendarDays size={11} />
              {formattedDate}
            </span>
          )}
        </div>

        {uploadedByName && (
          <p
            className="
              mt-1
              truncate
              text-[10px]
              text-[#9AA59F]
            "
            title={uploadedByName}
          >
            Uploaded by {uploadedByName}
          </p>
        )}
      </div>

      {/* Type */}
      <span
        className="
          hidden
          h-8
          w-8
          shrink-0
          items-center
          justify-center
          rounded-lg
          bg-[#F7F9F7]
          text-[#1F5C45]
          sm:flex
        "
        title={isVideo ? 'Video' : 'Image'}
      >
        {isVideo ? <Play size={14} fill="currentColor" /> : <FileImage size={15} />}
      </span>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-2">
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(media)}
            className="
              rounded-lg
              bg-[#E8F1EC]
              px-3
              py-2
              text-xs
              font-semibold
              text-[#1F5C45]
              transition
              hover:bg-[#DCEBE2]
              focus:outline-none
              focus:ring-2
              focus:ring-[#1F5C45]/20
            "
          >
            Select
          </button>
        )}

        <button
          type="button"
          onClick={() => onView?.(media)}
          className="
            rounded-lg
            border
            border-[#DDE4DF]
            px-3
            py-2
            text-xs
            font-medium
            text-[#52645A]
            transition
            hover:bg-[#F7F9F7]
            hover:text-[#164536]
            focus:outline-none
            focus:ring-2
            focus:ring-[#1F5C45]/20
          "
        >
          View
        </button>
      </div>
    </article>
  );
}
