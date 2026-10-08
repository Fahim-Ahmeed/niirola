import PaymentDetailsPageContent from '@/features/admin/payments/components/PaymentDetailsPageContent';

interface PaymentDetailsPageProps {
  params: Promise<{
    paymentId: string;
  }>;
}

export default async function PaymentDetailsPage({ params }: PaymentDetailsPageProps) {
  const { paymentId } = await params;

  return <PaymentDetailsPageContent paymentId={paymentId} />;
}
