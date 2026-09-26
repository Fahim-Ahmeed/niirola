import BundleDetailsPageContent from '@/features/admin/bundles/components/bundle-details-page-content';

interface BundleDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function BundleDetailsPage({ params }: BundleDetailsPageProps) {
  const { id } = await params;

  return <BundleDetailsPageContent bundleId={id} />;
}
