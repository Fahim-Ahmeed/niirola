import { AdminDetailsPageContent } from '@/features/admin/admins/components/AdminDetailsPageContent';

interface AdminDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminDetailsPage({ params }: AdminDetailsPageProps) {
  const { id } = await params;

  return <AdminDetailsPageContent adminId={id} />;
}
