'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { useDeleteCategoryMutation } from '@/features/admin/categories/api/categoryApi';

import CategoryPageHeader from './CategoryPageHeader';
import CategoryList from './CategoryList';

import { useCategories } from '../hooks/useCategories';

import type { AdminCategory } from '../types/category.types';

export default function CategoryPageContent() {
  const router = useRouter();

  const { categories, isLoading } = useCategories();

  const [deleteCategory] = useDeleteCategoryMutation();

  /*
   * ============================================================
   * EDIT
   * ============================================================
   */

  const handleEdit = useCallback(
    (category: AdminCategory) => {
      router.push(`/categories/${category._id}`);
    },
    [router],
  );

  /*
   * ============================================================
   * DEACTIVATE
   * ============================================================
   */

  const handleDeactivate = useCallback(
    async (category: AdminCategory) => {
      const confirmed = window.confirm(`Are you sure you want to deactivate "${category.name}"?`);

      if (!confirmed) {
        return;
      }

      try {
        await deleteCategory(category._id).unwrap();

        toast.success('Category deactivated successfully.');
      } catch {
        // Error toast is handled globally by apiToastMiddleware.
      }
    },
    [deleteCategory],
  );

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <div className="space-y-6">
      <CategoryPageHeader
        totalCategories={categories.length}
        onAddCategory={() => router.push('/categories/create')}
      />

      <CategoryList
        categories={categories}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDeactivate={handleDeactivate}
      />
    </div>
  );
}
