'use client';

import { use } from 'react';

import CategoryEditPageContent from '@/features/admin/categories/components/CategoryEditPageContent';

interface EditCategoryPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditCategoryPage({ params }: EditCategoryPageProps) {
  const { id } = use(params);

  return <CategoryEditPageContent categoryId={id} />;
}
