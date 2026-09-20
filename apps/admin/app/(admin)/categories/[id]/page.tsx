import CategoryDetailsPageContent from '@/features/admin/categories/components/CategoryPageContent';
import type { ComponentType } from 'react';

interface CategoryDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function CategoryDetailsPage({ params }: CategoryDetailsPageProps) {
  const { id } = await params;

  const CategoryDetailsContent = CategoryDetailsPageContent as ComponentType<{
    categoryId: string;
  }>;

  return <CategoryDetailsContent categoryId={id} />;
}
