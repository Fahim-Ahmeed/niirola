import OrderDetailsPageContent from '@/features/admin/orders/components/OrderDetailsPageContent';

interface OrderDetailsPageProps {
  params: Promise<{
    orderId: string;
  }>;
}

export default async function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const { orderId } = await params;

  return <OrderDetailsPageContent orderId={orderId} />;
}
