
import BundleDetailsContainer from "@/features/bundles/components/BundleDetailsContainer";

interface BundlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function BundlePage({
  params,
}: BundlePageProps) {
  const { slug } = await params;

  return <BundleDetailsContainer slug={slug} />;
}

