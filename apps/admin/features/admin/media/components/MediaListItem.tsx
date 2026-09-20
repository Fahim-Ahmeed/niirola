'use client';

import Image from 'next/image';
import { CalendarDays, FileImage, Folder, Play } from 'lucide-react';

import type { AdminMedia } from '../types/media.types';

import { formatDate, getDimensions } from '../utils/media.utils';

interface MediaListItemProps {
  media: AdminMedia;
  onSelect?: (media: AdminMedia) => void;
  onView?: (media: AdminMedia) => void;
}

export default function MediaListItem({ media, onSelect, onView }: MediaListItemProps) {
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
        overflow-hidden
        rounded-xl
        border
        border-[#E1E7E2]
        bg-white
        shadow-sm
        transition
        duration-200
        hover:border-[#CDDAD2]
        hover:shadow-md
      "
    >
      <div className="flex min-w-0 items-center gap-4 p-3">
        {/* Thumbnail */}
        <button
          type="button"
          onClick={() => onView?.(media)}
          aria-label={`View ${mediaTitle}`}
          className="
            relative
            h-16
            w-16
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
              sizes="64px"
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
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-full
                  bg-[#E8F1EC]
                  text-[#1F5C45]
                "
              >
                <Play size={15} fill="currentColor" />
              </span>
            </div>
          )}
        </button>

        {/* Name */}
        <div className="min-w-0 flex-[2]">
          <button
            type="button"
            onClick={() => onView?.(media)}
            className="block max-w-full text-left focus:outline-none"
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
                mt-1
                truncate
                text-[11px]
                text-[#8A9990]
              "
              title={media.publicId}
            >
              {media.publicId}
            </p>
          </button>
        </div>

        {/* Folder */}
        <div
          className="
            hidden
            min-w-0
            flex-1
            items-center
            gap-1.5
            lg:flex
          "
          title={folderName}
        >
          <Folder size={13} className="shrink-0 text-[#1F5C45]" />

          <span
            className="
              truncate
              text-xs
              text-[#6F8075]
            "
          >
            {folderName}
          </span>
        </div>

        {/* Dimensions */}
        <div
          className="
            hidden
            w-28
            shrink-0
            text-xs
            text-[#6F8075]
            xl:block
          "
        >
          {getDimensions(media)}
        </div>

        {/* Type / format */}
        <div className="hidden w-20 shrink-0 sm:block">
          <span
            className="
              inline-flex
              items-center
              gap-1.5
              rounded-lg
              bg-[#F7F9F7]
              px-2.5
              py-1.5
              text-[10px]
              font-semibold
              uppercase
              tracking-wide
              text-[#52645A]
            "
          >
            {isVideo ? <Play size={11} fill="currentColor" /> : <FileImage size={12} />}

            {media.format}
          </span>
        </div>

        {/* Date */}
        <div
          className="
            hidden
            w-28
            shrink-0
            items-center
            gap-1
            text-[11px]
            text-[#8A9990]
            2xl:flex
          "
        >
          {formattedDate && (
            <>
              <CalendarDays size={12} />
              <span>{formattedDate}</span>
            </>
          )}
        </div>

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
      </div>

      {/* Extra metadata for smaller screens */}
      <div
        className="
          flex
          items-center
          gap-3
          border-t
          border-[#E8ECE9]
          px-3
          py-2
          text-[10px]
          text-[#8A9990]
          sm:hidden
        "
      >
        <span>{getDimensions(media)}</span>

        {formattedDate && (
          <span className="flex items-center gap-1">
            <CalendarDays size={10} />
            {formattedDate}
          </span>
        )}

        {uploadedByName && (
          <span className="truncate" title={uploadedByName}>
            {uploadedByName}
          </span>
        )}
      </div>
    </article>
  );
}
