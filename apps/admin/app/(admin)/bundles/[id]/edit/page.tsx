import BundleEditPageContent from '@/features/admin/bundles/components/bundle-edit-page-content';

type EditBundlePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditBundlePage({ params }: EditBundlePageProps) {
  const { id } = await params;

  return <BundleEditPageContent bundleId={id} />;
}
