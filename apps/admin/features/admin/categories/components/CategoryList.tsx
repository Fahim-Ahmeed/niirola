'use client';

import { useState } from 'react';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';

import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';

import { Check, GripVertical, Loader2, X } from 'lucide-react';

import { toast } from 'sonner';

import CategoryCard from './CategoryCard';

import type { AdminCategory } from '../types/category.types';

interface CategoryListProps {
  categories: AdminCategory[];

  isLoading?: boolean;
  isMutating?: boolean;
  isActivating?: boolean;
  isDeactivating?: boolean;

  onActivate: (categoryId: string) => Promise<unknown>;

  onDeactivate: (categoryId: string) => Promise<unknown>;

  /*
   * ============================================================
   * REORDER
   * ============================================================
   */

  isReorderMode?: boolean;

  reorderItems?: AdminCategory[];

  isReordering?: boolean;

  isFetchingReorderCategories?: boolean;

  onOpenReorder?: () => Promise<unknown>;

  onCloseReorder?: () => void;

  onReorderItemsChange?: (categories: AdminCategory[]) => void;

  onReorder?: (orderedIds?: string[]) => Promise<unknown>;
}

/*
 * ============================================================
 * SORTABLE CATEGORY ITEM
 * ============================================================
 */

interface SortableCategoryItemProps {
  category: AdminCategory;

  isMutating: boolean;
  isActivating: boolean;
  isDeactivating: boolean;

  onActivate: (categoryId: string) => Promise<unknown>;

  onDeactivate: (categoryId: string) => Promise<unknown>;
}

function SortableCategoryItem({
  category,
  isMutating,
  isActivating,
  isDeactivating,
  onActivate,
  onDeactivate,
}: SortableCategoryItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: category._id,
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
      className={`relative min-w-0 ${isDragging ? 'z-20 scale-[1.01] opacity-90' : ''}`}
    >
      {/* ======================================================
          DRAG HANDLE
          ====================================================== */}

      <button
        type="button"
        aria-label={`Drag ${category.name}`}
        title="Drag to reorder"
        {...attributes}
        {...listeners}
        className="absolute left-3 top-3 z-30 inline-flex h-9 w-9 touch-none cursor-grab items-center justify-center rounded-lg border border-gray-200 bg-white/95 text-gray-400 shadow-sm transition hover:border-[#1F5C45] hover:bg-[#F7F9F7] hover:text-[#1F5C45] active:cursor-grabbing"
      >
        <GripVertical className="h-5 w-5" />
      </button>

      <CategoryCard
        category={category}
        isMutating={isMutating}
        isActivating={isActivating}
        isDeactivating={isDeactivating}
        onActivate={onActivate}
        onDeactivate={onDeactivate}
      />
    </div>
  );
}

/*
 * ============================================================
 * CATEGORY LIST
 * ============================================================
 */

export default function CategoryList({
  categories,

  isLoading = false,
  isMutating = false,
  isActivating = false,
  isDeactivating = false,

  onActivate,
  onDeactivate,

  isReorderMode = false,
  reorderItems = [],
  isReordering = false,
  isFetchingReorderCategories = false,

  onCloseReorder,
  onReorderItemsChange,
  onReorder,
}: CategoryListProps) {
  /*
   * ============================================================
   * LOCAL SAVE STATE
   * ============================================================
   */

  const [isSaving, setIsSaving] = useState(false);

  /*
   * ============================================================
   * DND SENSORS
   * ============================================================
   */

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),

    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    }),

    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  /*
   * ============================================================
   * DRAG END
   * ============================================================
   */

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      return;
    }

    if (active.id === over.id) {
      return;
    }

    const oldIndex = reorderItems.findIndex((category) => category._id === active.id);

    const newIndex = reorderItems.findIndex((category) => category._id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const nextItems = arrayMove(reorderItems, oldIndex, newIndex);

    onReorderItemsChange?.(nextItems);
  };

  /*
   * ============================================================
   * SAVE ORDER
   * ============================================================
   */

  const handleSaveOrder = async () => {
    if (reorderItems.length === 0 || isSaving || isReordering) {
      return;
    }

    const orderedIds = reorderItems.map((category) => category._id);

    try {
      setIsSaving(true);

      await onReorder?.(orderedIds);

      toast.success('Category order saved successfully');
    } catch (error) {
      console.error('Failed to save category order:', error);

      toast.error('Failed to save category order');
    } finally {
      setIsSaving(false);
    }
  };

  /*
   * ============================================================
   * LOADING STATE
   * ============================================================
   */

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="h-40 animate-pulse bg-gray-100" />

            <div className="space-y-4 p-5">
              <div className="h-5 w-2/3 animate-pulse rounded bg-gray-100" />

              <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />

              <div className="grid grid-cols-2 gap-3">
                <div className="h-20 animate-pulse rounded-lg bg-gray-100" />

                <div className="h-20 animate-pulse rounded-lg bg-gray-100" />
              </div>

              <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  /*
   * ============================================================
   * REORDER LIST LOADING
   * ============================================================
   */

  if (isReorderMode && isFetchingReorderCategories) {
    return (
      <div className="rounded-xl border border-[#C5A46D]/40 bg-white p-8">
        <div className="flex min-h-40 flex-col items-center justify-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-[#1F5C45]" />

          <p className="text-sm font-medium text-gray-600">Loading categories for reordering...</p>
        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * REORDER MODE
   * ============================================================
   */

  if (isReorderMode) {
    if (reorderItems.length === 0) {
      return (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-sm text-gray-500">No active categories available for reordering.</p>

          <button
            type="button"
            onClick={onCloseReorder}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-50"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        {/* ====================================================
            REORDER HEADER
            ==================================================== */}

        <div className="flex flex-col gap-4 rounded-xl border border-[#C5A46D]/40 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#164536]">Reorder Categories</h3>

            <p className="mt-1 text-sm text-gray-500">
              Drag and drop categories to change their display order.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSaving || isReordering}
              onClick={onCloseReorder}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>

            <button
              type="button"
              disabled={isSaving || isReordering || reorderItems.length === 0}
              onClick={handleSaveOrder}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving || isReordering ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}

              {isSaving || isReordering ? 'Saving...' : 'Save Order'}
            </button>
          </div>
        </div>

        {/* ====================================================
            SORTABLE GRID
            ==================================================== */}

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={reorderItems.map((category) => category._id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {reorderItems.map((category) => (
                <SortableCategoryItem
                  key={category._id}
                  category={category}
                  isMutating={isMutating || isSaving || isReordering}
                  isActivating={isActivating}
                  isDeactivating={isDeactivating}
                  onActivate={onActivate}
                  onDeactivate={onDeactivate}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    );
  }

  /*
   * ============================================================
   * NORMAL EMPTY STATE
   * ============================================================
   */

  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <p className="text-sm text-gray-500">No categories found.</p>
      </div>
    );
  }

  /*
   * ============================================================
   * NORMAL CATEGORY GRID
   * ============================================================
   */

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {categories.map((category) => (
        <CategoryCard
          key={category._id}
          category={category}
          isMutating={isMutating}
          isActivating={isActivating}
          isDeactivating={isDeactivating}
          onActivate={onActivate}
          onDeactivate={onDeactivate}
        />
      ))}
    </div>
  );
}
