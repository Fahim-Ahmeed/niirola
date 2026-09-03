import BrandEditPageContent from '@/features/admin/brands/components/BrandEditPageContent';

interface BrandEditPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function BrandEditPage({ params }: BrandEditPageProps) {
  const { id } = await params;

  return <BrandEditPageContent brandId={id} />;
}
