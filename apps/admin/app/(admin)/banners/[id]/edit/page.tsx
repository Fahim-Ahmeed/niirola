import BannerEditPage from '@/features/admin/banners/components/BannerEditPage';

interface BannerEditRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function BannerEditRoute({ params }: BannerEditRouteProps) {
  const { id } = await params;

  return <BannerEditPage bannerId={id} />;
}
