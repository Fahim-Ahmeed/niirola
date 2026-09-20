'use client';

import Image from 'next/image';
import {
  CalendarDays,
  ChevronDown,
  Eye,
  FileImage,
  Folder,
  HardDrive,
  ImageIcon,
  Loader2,
  Move,
  Package,
  Pencil,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import type { ReactNode } from 'react';

import { useGetMediaUsageQuery } from '../api/media.api';

import type { AdminMedia, MediaFolder, MediaUsageItem } from '../types/media.types';

import { formatBytes } from '../utils/media.utils';

interface MediaPreviewModalProps {
  media: AdminMedia | null;
  open: boolean;
  folders: MediaFolder[];
  isFoldersLoading?: boolean;
  isUpdating?: boolean;
  isMoving?: boolean;
  isDeleting?: boolean;
  onClose: () => void;
  onUpdateAltText: (id: string, altText: string) => Promise<void>;
  onMove: (id: string, folderId: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const MAX_ALT_TEXT_LENGTH = 200;

const formatDateTime = (date: string): string => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Unknown';
  }

  return parsedDate.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export default function MediaPreviewModal({
  media,
  open,
  folders,
  isFoldersLoading = false,
  isUpdating = false,
  isMoving = false,
  isDeleting = false,
  onClose,
  onUpdateAltText,
  onMove,
  onDelete,
}: MediaPreviewModalProps) {
  const [isEditingAltText, setIsEditingAltText] = useState(false);
  const [altText, setAltText] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState('');
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] = useState(false);
  const [isUsageOpen, setIsUsageOpen] = useState(false);

  const {
    data: usageData,
    isLoading: isUsageLoading,
    isFetching: isUsageFetching,
    error: usageError,
    refetch: refetchUsage,
  } = useGetMediaUsageQuery(media?._id ?? '', {
    skip: !open || !media,
  });

  const isBusy = isUpdating || isMoving || isDeleting;

  const isImage = media?.resourceType === 'image';
  const isVideo = media?.resourceType === 'video';

  const uploadedByName =
    media && typeof media.uploadedBy !== 'string'
      ? media.uploadedBy.name || media.uploadedBy.email || null
      : null;

  const folderName = media?.folder?.name || 'Unknown folder';

  const activeFolders = useMemo(() => folders.filter((folder) => folder.isActive), [folders]);

  const hasAltTextChanged = Boolean(media && altText.trim() !== (media.altText ?? ''));

  const hasFolderChanged = Boolean(media && selectedFolderId !== (media.folder?.id ?? ''));

  const usageTotal = usageData
    ? Object.values(usageData.usage).reduce((total, items) => total + items.length, 0)
    : 0;

  /*
   * Keyboard accessibility.
   *
   * Escape closes the modal unless an update/move/delete
   * operation is currently running.
   */
  useEffect(() => {
    if (!open || !media) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      if (isBusy) {
        return;
      }

      onClose();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, media, isBusy, onClose]);

  if (!open || !media) {
    return null;
  }

  const handleSaveAltText = async () => {
    const nextAltText = altText.trim();

    if (nextAltText === (media.altText ?? '')) {
      setIsEditingAltText(false);
      return;
    }

    try {
      await onUpdateAltText(media._id, nextAltText);

      setIsEditingAltText(false);
    } catch {
      // Parent handles the error toast.
    }
  };

  const handleMove = async () => {
    if (!selectedFolderId || selectedFolderId === media.folder?.id) {
      return;
    }

    try {
      await onMove(media._id, selectedFolderId);
    } catch {
      // Parent handles the error toast.
    }
  };

  const handleDelete = async () => {
    try {
      await onDelete(media._id);
    } catch {
      // Parent handles the error toast.
    }
  };

  return (
    <div
      className="
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        bg-[#164536]/30
        p-2
        backdrop-blur-sm
        sm:p-4
      "
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-preview-modal-title"
    >
      <div
        className="
          flex
          max-h-[96vh]
          w-full
          max-w-5xl
          flex-col
          overflow-hidden
          rounded-2xl
          border
          border-[#E1E7E2]
          bg-white
          shadow-2xl
          sm:max-h-[92vh]
        "
      >
        {/* Header */}
        <div
          className="
            flex
            shrink-0
            items-center
            justify-between
            border-b
            border-[#E8ECE9]
            px-4
            py-3.5
            sm:px-6
            sm:py-4
          "
        >
          <div className="min-w-0">
            <h2
              id="media-preview-modal-title"
              className="
                truncate
                text-base
                font-semibold
                text-[#164536]
              "
            >
              Media details
            </h2>

            <p
              className="
                mt-0.5
                truncate
                text-xs
                text-[#8A9990]
              "
              title={media.publicId}
            >
              {media.publicId}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close media details"
            className="
              ml-4
              shrink-0
              rounded-lg
              p-2
              text-[#6F8075]
              transition
              hover:bg-[#F4F6F4]
              hover:text-[#164536]
              focus:outline-none
              focus:ring-2
              focus:ring-[#1F5C45]/20
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <X size={19} />
          </button>
        </div>

        {/* Content */}
        <div className="min-h-0 overflow-y-auto">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
            {/* Preview */}
            <div
              className="
                flex
                min-h-[280px]
                items-center
                justify-center
                bg-[#F4F6F4]
                p-4
                sm:min-h-[360px]
                sm:p-8
                lg:min-h-[600px]
              "
            >
              {isImage ? (
                <div className="relative h-full min-h-[240px] w-full max-w-3xl sm:min-h-[300px]">
                  <Image
                    src={media.secureUrl}
                    alt={media.altText || 'Media asset preview'}
                    fill
                    sizes="
                      (max-width: 640px) 100vw,
                      (max-width: 1024px) 70vw,
                      65vw
                    "
                    className="object-contain"
                    priority
                  />
                </div>
              ) : isVideo ? (
                <div className="w-full max-w-3xl">
                  <video
                    src={media.secureUrl}
                    controls
                    preload="metadata"
                    className="
                      max-h-[65vh]
                      w-full
                      rounded-xl
                      bg-black
                      object-contain
                      shadow-sm
                    "
                  >
                    Your browser does not support video playback.
                  </video>
                </div>
              ) : (
                <div
                  className="
                    flex
                    flex-col
                    items-center
                    gap-2
                    text-[#8A9990]
                  "
                >
                  <FileImage size={32} />

                  <p className="text-sm">Preview unavailable</p>
                </div>
              )}
            </div>

            {/* Details */}
            <aside
              className="
                border-t
                border-[#E8ECE9]
                bg-white
                p-4
                sm:p-6
                lg:border-l
                lg:border-t-0
              "
            >
              <div className="space-y-6">
                {/* Alt Text */}
                <section>
                  <div className="flex items-center justify-between gap-3">
                    <p
                      className="
                        text-xs
                        font-medium
                        uppercase
                        tracking-wide
                        text-[#8A9990]
                      "
                    >
                      Alt text
                    </p>

                    {!isEditingAltText && (
                      <button
                        type="button"
                        onClick={() => {
                          setAltText(media.altText ?? '');
                          setIsEditingAltText(true);
                        }}
                        disabled={isBusy}
                        className="
                          inline-flex
                          items-center
                          gap-1.5
                          rounded-lg
                          px-2
                          py-1
                          text-xs
                          font-medium
                          text-[#1F5C45]
                          transition
                          hover:bg-[#E8F1EC]
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                        "
                      >
                        <Pencil size={13} />
                        Edit
                      </button>
                    )}
                  </div>

                  {isEditingAltText ? (
                    <div className="mt-3 space-y-2">
                      <textarea
                        value={altText}
                        onChange={(event) =>
                          setAltText(event.target.value.slice(0, MAX_ALT_TEXT_LENGTH))
                        }
                        maxLength={MAX_ALT_TEXT_LENGTH}
                        rows={3}
                        disabled={isUpdating}
                        autoFocus
                        className="
                          w-full
                          resize-none
                          rounded-xl
                          border
                          border-[#DDE4DF]
                          bg-white
                          px-3
                          py-2.5
                          text-sm
                          text-[#263A31]
                          outline-none
                          transition
                          placeholder:text-[#A0ABA5]
                          focus:border-[#1F5C45]
                          focus:ring-2
                          focus:ring-[#1F5C45]/10
                          disabled:cursor-not-allowed
                          disabled:bg-[#F7F9F7]
                        "
                        placeholder="Describe the image"
                      />

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] text-[#8A9990]">
                          {altText.length}/{MAX_ALT_TEXT_LENGTH}
                        </span>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setAltText(media.altText ?? '');
                              setIsEditingAltText(false);
                            }}
                            disabled={isUpdating}
                            className="
                              rounded-lg
                              border
                              border-[#DDE4DF]
                              px-3
                              py-1.5
                              text-xs
                              font-medium
                              text-[#52645A]
                              transition
                              hover:bg-[#F7F9F7]
                              disabled:cursor-not-allowed
                              disabled:opacity-50
                            "
                          >
                            Cancel
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              void handleSaveAltText();
                            }}
                            disabled={isUpdating || !hasAltTextChanged}
                            className="
                              inline-flex
                              items-center
                              gap-1.5
                              rounded-lg
                              bg-[#1F5C45]
                              px-3
                              py-1.5
                              text-xs
                              font-semibold
                              text-white
                              transition
                              hover:bg-[#164536]
                              disabled:cursor-not-allowed
                              disabled:opacity-50
                            "
                          >
                            {isUpdating ? (
                              <>
                                <Loader2 size={13} className="animate-spin" />
                                Saving...
                              </>
                            ) : (
                              'Save'
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p
                      className="
                        mt-1.5
                        break-words
                        text-sm
                        text-[#263A31]
                      "
                    >
                      {media.altText || 'No alt text'}
                    </p>
                  )}
                </section>

                {/* Folder */}
                <section>
                  <div className="flex items-center justify-between gap-3">
                    <p
                      className="
                        text-xs
                        font-medium
                        uppercase
                        tracking-wide
                        text-[#8A9990]
                      "
                    >
                      Folder
                    </p>

                    <Move size={14} className="text-[#1F5C45]" />
                  </div>

                  <div className="mt-3 space-y-2.5">
                    <div
                      className="
                        flex
                        items-center
                        gap-2
                        text-sm
                        text-[#263A31]
                      "
                    >
                      <Folder size={15} className="shrink-0 text-[#1F5C45]" />

                      <span className="break-words">{folderName}</span>
                    </div>

                    <select
                      value={selectedFolderId}
                      onChange={(event) => setSelectedFolderId(event.target.value)}
                      disabled={isBusy || isFoldersLoading}
                      className="
                        h-10
                        w-full
                        rounded-xl
                        border
                        border-[#DDE4DF]
                        bg-white
                        px-3
                        text-sm
                        text-[#263A31]
                        outline-none
                        transition
                        focus:border-[#1F5C45]
                        focus:ring-2
                        focus:ring-[#1F5C45]/10
                        disabled:cursor-not-allowed
                        disabled:bg-[#F7F9F7]
                      "
                    >
                      {isFoldersLoading ? (
                        <option value="">Loading folders...</option>
                      ) : (
                        activeFolders.map((folder) => (
                          <option key={folder.id} value={folder.id}>
                            {folder.name}
                          </option>
                        ))
                      )}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        void handleMove();
                      }}
                      disabled={isBusy || isFoldersLoading || !hasFolderChanged}
                      className="
                        inline-flex
                        h-9
                        w-full
                        items-center
                        justify-center
                        gap-1.5
                        rounded-lg
                        bg-[#E8F1EC]
                        px-3
                        text-xs
                        font-semibold
                        text-[#1F5C45]
                        transition
                        hover:bg-[#DCEBE2]
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                      "
                    >
                      {isMoving ? (
                        <>
                          <Loader2 size={13} className="animate-spin" />
                          Moving...
                        </>
                      ) : (
                        <>
                          <Move size={13} />
                          Move to folder
                        </>
                      )}
                    </button>
                  </div>
                </section>

                {/* File Information */}
                <section>
                  <p
                    className="
                      text-xs
                      font-medium
                      uppercase
                      tracking-wide
                      text-[#8A9990]
                    "
                  >
                    File information
                  </p>

                  <div className="mt-3 space-y-3">
                    <DetailRow label="Type" value={media.resourceType} />

                    <DetailRow label="Format" value={media.format.toUpperCase()} />

                    <DetailRow
                      label="Size"
                      value={formatBytes(media.bytes)}
                      icon={<HardDrive size={14} />}
                    />

                    <DetailRow
                      label="Dimensions"
                      value={
                        media.width && media.height
                          ? `${media.width} × ${media.height}px`
                          : 'Unknown'
                      }
                    />
                  </div>
                </section>

                {/* Dates */}
                <section>
                  <p
                    className="
                      text-xs
                      font-medium
                      uppercase
                      tracking-wide
                      text-[#8A9990]
                    "
                  >
                    Dates
                  </p>

                  <div className="mt-3 space-y-3">
                    <DetailRow
                      label="Uploaded"
                      value={formatDateTime(media.createdAt)}
                      icon={<CalendarDays size={14} />}
                    />

                    <DetailRow label="Updated" value={formatDateTime(media.updatedAt)} />
                  </div>
                </section>

                {/* Uploaded By */}
                {uploadedByName && (
                  <section>
                    <p
                      className="
                        text-xs
                        font-medium
                        uppercase
                        tracking-wide
                        text-[#8A9990]
                      "
                    >
                      Uploaded by
                    </p>

                    <p
                      className="
                        mt-1.5
                        break-words
                        text-sm
                        text-[#263A31]
                      "
                    >
                      {uploadedByName}
                    </p>
                  </section>
                )}

                {/* Usage */}
                <section
                  className="
                    border-t
                    border-[#E8ECE9]
                    pt-5
                  "
                >
                  <button
                    type="button"
                    onClick={() => setIsUsageOpen((current) => !current)}
                    className="
                      flex
                      w-full
                      items-center
                      justify-between
                      gap-3
                      rounded-xl
                      border
                      border-[#DDE4DF]
                      bg-[#F8FAF8]
                      px-3.5
                      py-3
                      text-left
                      transition
                      hover:bg-[#F4F7F5]
                      focus:outline-none
                      focus:ring-2
                      focus:ring-[#1F5C45]/20
                    "
                    aria-expanded={isUsageOpen}
                  >
                    <span
                      className="
                        flex
                        min-w-0
                        items-center
                        gap-2.5
                      "
                    >
                      <span
                        className="
                          flex
                          h-8
                          w-8
                          shrink-0
                          items-center
                          justify-center
                          rounded-lg
                          bg-[#E8F1EC]
                          text-[#1F5C45]
                        "
                      >
                        <Eye size={15} />
                      </span>

                      <span className="min-w-0">
                        <span
                          className="
                            block
                            text-sm
                            font-semibold
                            text-[#263A31]
                          "
                        >
                          Usage
                        </span>

                        <span
                          className="
                            block
                            text-[11px]
                            text-[#8A9990]
                          "
                        >
                          {isUsageLoading
                            ? 'Checking usage...'
                            : usageData?.isUsed
                              ? `${usageTotal} reference${usageTotal === 1 ? '' : 's'}`
                              : 'Not currently used'}
                        </span>
                      </span>
                    </span>

                    <ChevronDown
                      size={16}
                      className={`
                        shrink-0
                        text-[#6F8075]
                        transition-transform
                        ${isUsageOpen ? 'rotate-180' : ''}
                      `}
                    />
                  </button>

                  {isUsageOpen && (
                    <div className="mt-3">
                      {isUsageLoading || isUsageFetching ? (
                        <div
                          className="
                            flex
                            items-center
                            justify-center
                            rounded-xl
                            border
                            border-[#E8ECE9]
                            bg-white
                            px-4
                            py-6
                            text-xs
                            text-[#8A9990]
                          "
                        >
                          <Loader2
                            size={15}
                            className="
                              mr-2
                              animate-spin
                              text-[#1F5C45]
                            "
                          />
                          Checking media usage...
                        </div>
                      ) : usageError ? (
                        <div
                          className="
                            rounded-xl
                            border
                            border-red-200
                            bg-red-50
                            px-3.5
                            py-3
                          "
                        >
                          <p
                            className="
                              text-xs
                              font-medium
                              text-red-700
                            "
                          >
                            Unable to load media usage.
                          </p>

                          <button
                            type="button"
                            onClick={() => void refetchUsage()}
                            className="
                              mt-2
                              text-xs
                              font-semibold
                              text-red-700
                              underline
                              underline-offset-2
                            "
                          >
                            Try again
                          </button>
                        </div>
                      ) : !usageData?.isUsed ? (
                        <div
                          className="
                            rounded-xl
                            border
                            border-[#DDE4DF]
                            bg-[#F8FAF8]
                            px-4
                            py-5
                            text-center
                          "
                        >
                          <span
                            className="
                              mx-auto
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
                            <ImageIcon size={16} />
                          </span>

                          <p
                            className="
                              mt-2
                              text-xs
                              font-semibold
                              text-[#263A31]
                            "
                          >
                            Media is not in use
                          </p>

                          <p
                            className="
                              mt-1
                              text-[11px]
                              text-[#8A9990]
                            "
                          >
                            No business records currently reference this asset.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <UsageGroup
                            label="Products"
                            icon={<Package size={14} />}
                            items={usageData.usage.products}
                          />

                          <UsageGroup
                            label="Product Variants"
                            icon={<Package size={14} />}
                            items={usageData.usage.productVariants}
                          />

                          <UsageGroup
                            label="Bundles"
                            icon={<Package size={14} />}
                            items={usageData.usage.bundles}
                          />

                          <UsageGroup
                            label="Categories"
                            icon={<Tag size={14} />}
                            items={usageData.usage.categories}
                          />

                          <UsageGroup
                            label="Brands"
                            icon={<Tag size={14} />}
                            items={usageData.usage.brands}
                          />

                          <UsageGroup
                            label="Banners"
                            icon={<ImageIcon size={14} />}
                            items={usageData.usage.banners}
                          />

                          <UsageGroup
                            label="Reviews"
                            icon={<Eye size={14} />}
                            items={usageData.usage.reviews}
                          />

                          <UsageGroup
                            label="Users"
                            icon={<Users size={14} />}
                            items={usageData.usage.users}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </section>

                {/* Public ID */}
                <section>
                  <p
                    className="
                      text-xs
                      font-medium
                      uppercase
                      tracking-wide
                      text-[#8A9990]
                    "
                  >
                    Public ID
                  </p>

                  <p
                    className="
                      mt-1.5
                      break-all
                      text-xs
                      leading-5
                      text-[#6F8075]
                    "
                    title={media.publicId}
                  >
                    {media.publicId}
                  </p>
                </section>

                {/* Delete */}
                <section
                  className="
                    border-t
                    border-[#E8ECE9]
                    pt-5
                  "
                >
                  {!isDeleteConfirmationOpen ? (
                    <button
                      type="button"
                      onClick={() => setIsDeleteConfirmationOpen(true)}
                      disabled={isBusy}
                      className="
                        inline-flex
                        h-10
                        w-full
                        items-center
                        justify-center
                        gap-2
                        rounded-xl
                        border
                        border-[#E8C9C6]
                        bg-[#FDF5F4]
                        px-4
                        text-sm
                        font-semibold
                        text-[#9E5F59]
                        transition
                        hover:bg-[#FAECEA]
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                      "
                    >
                      <Trash2 size={15} />
                      Delete media
                    </button>
                  ) : (
                    <div
                      className="
                        rounded-xl
                        border
                        border-[#E8C9C6]
                        bg-[#FDF5F4]
                        p-3.5
                      "
                    >
                      <p
                        className="
                          text-sm
                          font-semibold
                          text-[#7F4944]
                        "
                      >
                        Delete this media?
                      </p>

                      <p
                        className="
                          mt-1
                          text-xs
                          leading-5
                          text-[#9E5F59]
                        "
                      >
                        This action will permanently remove the media asset. If the asset is
                        currently in use, the server will prevent deletion.
                      </p>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setIsDeleteConfirmationOpen(false)}
                          disabled={isDeleting}
                          className="
                            flex-1
                            rounded-lg
                            border
                            border-[#DDE4DF]
                            bg-white
                            px-3
                            py-2
                            text-xs
                            font-medium
                            text-[#52645A]
                            transition
                            hover:bg-[#F7F9F7]
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                          "
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            void handleDelete();
                          }}
                          disabled={isDeleting}
                          className="
                            inline-flex
                            flex-1
                            items-center
                            justify-center
                            gap-1.5
                            rounded-lg
                            bg-[#B65C55]
                            px-3
                            py-2
                            text-xs
                            font-semibold
                            text-white
                            transition
                            hover:bg-[#994B45]
                            disabled:cursor-not-allowed
                            disabled:opacity-60
                          "
                        >
                          {isDeleting ? (
                            <>
                              <Loader2 size={13} className="animate-spin" />
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 size={13} />
                              Delete
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </aside>
          </div>
        </div>

        {/* Footer */}
        <div
          className="
            flex
            shrink-0
            items-center
            justify-end
            border-t
            border-[#E8ECE9]
            px-4
            py-3.5
            sm:px-6
            sm:py-4
          "
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="
              h-10
              rounded-xl
              border
              border-[#DDE4DF]
              px-4
              text-sm
              font-medium
              text-[#52645A]
              transition
              hover:bg-[#F7F9F7]
              hover:text-[#164536]
              focus:outline-none
              focus:ring-2
              focus:ring-[#1F5C45]/20
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface UsageGroupProps {
  label: string;
  icon: ReactNode;
  items: MediaUsageItem[];
}

function UsageGroup({ label, icon, items }: UsageGroupProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div
      className="
        rounded-xl
        border
        border-[#E8ECE9]
        bg-white
        p-3
      "
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className="
            flex
            items-center
            gap-2
            text-xs
            font-semibold
            text-[#52645A]
          "
        >
          <span className="text-[#1F5C45]">{icon}</span>

          {label}
        </span>

        <span
          className="
            rounded-full
            bg-[#E8F1EC]
            px-2
            py-0.5
            text-[10px]
            font-semibold
            text-[#1F5C45]
          "
        >
          {items.length}
        </span>
      </div>

      <div className="mt-2 space-y-1.5">
        {items.map((item) => (
          <div
            key={item.id}
            className="
              rounded-lg
              bg-[#F8FAF8]
              px-2.5
              py-2
            "
          >
            <p
              className="
                truncate
                text-[11px]
                font-medium
                text-[#263A31]
              "
            >
              {item.name}
            </p>

            <p
              className="
                mt-0.5
                truncate
                text-[10px]
                text-[#9AA69F]
              "
            >
              {item.id}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

interface DetailRowProps {
  label: string;
  value: string;
  icon?: ReactNode;
}

function DetailRow({ label, value, icon }: DetailRowProps) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        gap-4
        text-xs
      "
    >
      <span
        className="
          flex
          shrink-0
          items-center
          gap-1.5
          text-[#8A9990]
        "
      >
        {icon}
        {label}
      </span>

      <span
        className="
          break-words
          text-right
          font-medium
          text-[#52645A]
        "
      >
        {value}
      </span>
    </div>
  );
}
