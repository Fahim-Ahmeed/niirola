import { CustomerDetailsPageContent } from '@/features/admin/customers/components/CustomerDetailsPageContent';

interface CustomerDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function CustomerDetailsPage({ params }: CustomerDetailsPageProps) {
  const { id } = await params;

  return <CustomerDetailsPageContent customerId={id} />;
}
