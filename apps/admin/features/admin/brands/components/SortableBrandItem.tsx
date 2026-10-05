'use client';

import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { GripVertical } from 'lucide-react';
import Image from 'next/image';
import type { AdminBrand } from '../types/brand.types';

interface SortableBrandItemProps {
  brand: AdminBrand;
}

export default function SortableBrandItem({ brand }: SortableBrandItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: brand._id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-4 rounded-xl border bg-white p-4 transition ${
        isDragging ? 'border-[#C5A46D] shadow-lg' : 'border-gray-200'
      }`}
    >
      <button
        type="button"
        aria-label={`Drag ${brand.name}`}
        className="cursor-grab touch-none rounded-lg p-2 text-gray-400 hover:bg-[#E8F1EC] hover:text-[#1F5C45] active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-5 w-5" />
      </button>

      <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F7F9F7]">
        {brand.logo?.url ? (
          <Image
            src={brand.logo.url}
            alt={brand.logo.alt || `${brand.name} logo`}
            className="h-full w-full object-contain p-2"
          />
        ) : (
          <span className="text-xs text-gray-400">No Logo</span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-[#164536]">{brand.name}</p>

        <p className="mt-1 truncate text-xs text-gray-400">/{brand.slug}</p>
      </div>

      <div className="hidden text-right sm:block">
        <p className="text-xs text-gray-400">Active Products</p>

        <p className="font-semibold text-[#1F5C45]">{brand.activeProducts}</p>
      </div>
    </div>
  );
}
