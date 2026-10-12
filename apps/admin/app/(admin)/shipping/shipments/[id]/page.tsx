import ShipmentDetailsPageContent from '@/features/admin/shipping/components/shipments/ShipmentDetailsPageContent';

interface ShipmentDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function ShipmentDetailsPage({
    params,
}: ShipmentDetailsPageProps) {
    const { id } = await params;

    return <ShipmentDetailsPageContent shipmentId={id} />;
}