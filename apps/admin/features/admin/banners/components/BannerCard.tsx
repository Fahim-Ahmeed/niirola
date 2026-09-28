'use client';

import Image from 'next/image';
import Link from 'next/link';

import { CalendarDays, Edit3, Image as ImageIcon, Link2, Power, Trash2 } from 'lucide-react';

import type { Banner, BannerPlacement } from '../types/banner.types';

interface BannerCardProps {
  banner: Banner;
  isMutating: boolean;
  isActivating: boolean;
  isDeactivating: boolean;
  isDeleting: boolean;
  onActivate: (bannerId: string) => Promise<unknown>;
  onDeactivate: (bannerId: string) => Promise<unknown>;
  onDelete?: (bannerId: string) => Promise<unknown>;
}

export default function BannerCard({
  banner,
  isMutating,
  isActivating,
  isDeactivating,
  isDeleting,
  onActivate,
  onDeactivate,
  onDelete,
}: BannerCardProps) {
  const isActive = banner.isActive;

  const handleStatusChange = async () => {
    if (isActive) {
      await onDeactivate(banner._id);
      return;
    }

    await onActivate(banner._id);
  };

  const actionLoading = isActive ? isDeactivating : isActivating;

  const placementLabel = getPlacementLabel(banner.placement);
  const destinationLabel = getDestinationLabel(banner);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-[#C5A46D]/60 hover:shadow-sm">
      {/* Image Preview */}
      <div className="relative aspect-[16/7] overflow-hidden bg-[#F7F9F7]">
        {banner.desktopImage?.url ? (
          <Image
            src={banner.desktopImage.url}
            alt={banner.desktopImage.alt || banner.title || 'Banner'}
            fill
            sizes="(max-width: 1280px) 100vw, 600px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F1EC]">
              <ImageIcon className="h-7 w-7 text-[#1F5C45]" />
            </div>
          </div>
        )}

        {/* Status */}
        <div className="absolute right-3 top-3">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ${
              isActive ? 'bg-[#E8F1EC] text-[#1F5C45]' : 'bg-white/90 text-gray-500'
            }`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4 p-5">
        {/* Title + Placement */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-[#164536]">{banner.title}</h3>

            {banner.subtitle && (
              <p className="mt-1 truncate text-xs text-gray-400">{banner.subtitle}</p>
            )}
          </div>

          <span className="shrink-0 rounded-full bg-[#F4F0E6] px-2.5 py-1 text-xs font-medium text-[#9E7D4C]">
            {placementLabel}
          </span>
        </div>

        {/* Banner Info */}
        <div className="grid grid-cols-2 gap-3">
          {/* Destination */}
          <div className="rounded-lg bg-[#F7F9F7] p-3">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-[#1F5C45]" />

              <span className="text-xs text-gray-500">Destination</span>
            </div>

            <p className="mt-1 truncate text-sm font-semibold text-[#164536]">{destinationLabel}</p>
          </div>

          {/* Mobile Image */}
          <div className="rounded-lg bg-[#F7F9F7] p-3">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-[#C5A46D]" />

              <span className="text-xs text-gray-500">Mobile Image</span>
            </div>

            <p className="mt-1 text-sm font-semibold text-[#164536]">
              {banner.mobileImage ? 'Available' : 'Not set'}
            </p>
          </div>
        </div>

        {/* Schedule */}
        {(banner.startAt || banner.endAt) && (
          <div className="flex items-start gap-2 rounded-lg bg-[#F7F9F7] p-3">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#1F5C45]" />

            <div className="min-w-0">
              <p className="text-xs text-gray-500">Schedule</p>

              <p className="mt-1 text-xs font-medium text-[#164536]">
                {formatDateRange(banner.startAt, banner.endAt)}
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 border-t border-gray-100 pt-4">
          <Link
            href={`/banners/${banner._id}/edit`}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-[#1F5C45] hover:text-[#1F5C45]"
          >
            <Edit3 className="h-4 w-4" />
            Edit
          </Link>

          <button
            type="button"
            disabled={isMutating || actionLoading || isDeleting}
            onClick={handleStatusChange}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              isActive
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                : 'bg-[#1F5C45] text-white hover:bg-[#164536]'
            }`}
          >
            <Power className="h-4 w-4" />

            {actionLoading ? 'Updating...' : isActive ? 'Deactivate' : 'Activate'}
          </button>

          {onDelete && (
            <button
              type="button"
              disabled={isMutating || actionLoading || isDeleting}
              onClick={() => onDelete(banner._id)}
              className="inline-flex items-center justify-center rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              title="Delete banner"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function getPlacementLabel(placement: BannerPlacement): string {
  switch (placement) {
    case 'homepage_hero':
      return 'Homepage Hero';

    case 'homepage_secondary':
      return 'Homepage Secondary';

    case 'shop':
      return 'Shop';

    case 'category':
      return 'Category';

    default:
      return placement;
  }
}

function getDestinationLabel(banner: Banner): string {
  switch (banner.linkType) {
    case 'product':
      return 'Product';

    case 'products':
      return 'Products';

    case 'category':
      return 'Category';

    case 'categories':
      return 'Categories';

    case 'brand':
      return 'Brand';

    case 'brands':
      return 'Brands';

    case 'custom':
      return 'Custom URL';

    default:
      return 'No destination';
  }
}

function formatDateRange(startAt?: string | null, endAt?: string | null): string {
  const start = startAt ? formatDate(startAt) : 'Immediately';

  const end = endAt ? formatDate(endAt) : 'No end date';

  return `${start} → ${end}`;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
