'use client';

import { Edit, ExternalLink, Package, Star } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

import type { AdminProduct } from '../types/product.types';

import ProductVariantList from '../variants/components/ProductVariantList';
import useProductVariants from '../variants/hooks/useProductVariants';

interface ProductDetailsProps {
  product: AdminProduct;
}

export default function ProductDetails({ product }: ProductDetailsProps) {
  const router = useRouter();

  const primaryImage = product.images.find((image) => image.isPrimary) ?? product.images[0];

  const [selectedImageId, setSelectedImageId] = useState<string | undefined>(primaryImage?.mediaId);

  const selectedImage =
    product.images.find((image) => image.mediaId === selectedImageId) ?? primaryImage;

  const attributes = Object.entries(product.attributes ?? {});

  const {
    variants,
    isLoading: isVariantsLoading,
    isFetching: isVariantsFetching,
  } = useProductVariants({
    productId: product._id,
    admin: true,
    status: 'all',
  });

  const handleImageSelect = (mediaId: string) => {
    setSelectedImageId(mediaId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Product Details</h1>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                product.status === 'active'
                  ? 'bg-[#E8F1EC] text-[#1F5C45]'
                  : product.status === 'inactive'
                    ? 'bg-[#F6E9E7] text-[#B9827D]'
                    : 'bg-[#F4EEDF] text-[#9E7D4C]'
              }`}
            >
              {product.status}
            </span>
          </div>

          <p className="mt-1 text-sm text-[#6F8075]">
            View product information, content, and configuration.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push(`/products/${product._id}/edit`)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
        >
          <Edit size={17} />
          Edit Product
        </button>
      </div>

      {/* Main information */}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Images */}

        <section className="rounded-2xl border border-[#E4EAE6] bg-white p-5">
          {/* Main Image */}

          <div className="aspect-square overflow-hidden rounded-xl bg-[#F8FAF9]">
            {selectedImage ? (
              <Image
                src={selectedImage.url}
                alt={selectedImage.alt || product.name}
                width={700}
                height={700}
                priority
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#8A9990]">
                No image available
              </div>
            )}
          </div>

          {/* Thumbnails */}

          {product.images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-2">
              {product.images.map((image) => {
                const isSelected = image.mediaId === selectedImageId;

                return (
                  <button
                    key={image.mediaId}
                    type="button"
                    onMouseEnter={() => handleImageSelect(image.mediaId)}
                    onFocus={() => handleImageSelect(image.mediaId)}
                    onClick={() => handleImageSelect(image.mediaId)}
                    aria-label={`View image ${product.images.indexOf(image) + 1}`}
                    aria-pressed={isSelected}
                    className={`aspect-square overflow-hidden rounded-lg bg-[#F8FAF9] transition ${
                      isSelected
                        ? 'border-2 border-[#1F5C45] ring-2 ring-[#1F5C45]/10'
                        : 'border border-[#E4EAE6] hover:border-[#9CB9A9]'
                    }`}
                  >
                    <Image
                      src={image.url}
                      alt={image.alt || product.name}
                      width={120}
                      height={120}
                      className="h-full w-full object-cover transition duration-200 hover:scale-105"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Product information */}

        <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
          <div>
            <h2 className="text-xl font-bold text-[#164536]">{product.name}</h2>

            <p className="mt-1 text-sm text-[#7A8981]">/{product.slug}</p>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <InfoItem label="Brand" value={product.brand?.name || '—'} />

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8A9990]">
                Categories
              </p>

              {product.categories?.length > 0 ? (
                <div className="mt-1 flex flex-wrap gap-2">
                  {product.categories.map((category) => (
                    <span
                      key={category._id}
                      className="rounded-full bg-[#F6E9E7] px-3 py-1 text-xs font-semibold text-[#164536]"
                    >
                      {category.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-sm font-medium text-[#43564B]">—</p>
              )}
            </div>

            <InfoItem label="Condition" value={formatValue(product.condition)} />
            <InfoItem label="Initial Sold Count" value={String(product.initialSoldCount)} />

            <InfoItem
              label="Rating"
              value={`${Number(product.rating?.average ?? 0).toFixed(1)} (${product.rating?.count ?? 0} reviews)`}
              icon={<Star size={15} />}
            />

            <InfoItem
              label="Images"
              value={`${product.images.length} image${product.images.length === 1 ? '' : 's'}`}
            />
          </div>

          {product.shortDescription && (
            <div className="mt-6 border-t border-[#EEF2EF] pt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8A9990]">
                Short Description
              </p>

              <p className="mt-2 text-sm leading-6 text-[#43564B]">{product.shortDescription}</p>
            </div>
          )}

          <div className="mt-6 border-t border-[#EEF2EF] pt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#8A9990]">
              Description
            </p>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#43564B]">
              {product.description}
            </p>
          </div>

          {product.videoUrl && (
            <div className="mt-6 border-t border-[#EEF2EF] pt-5">
              <a
                href={product.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F5C45] hover:text-[#164536]"
              >
                <ExternalLink size={16} />
                View Product Video
              </a>
            </div>
          )}
        </section>
      </div>

      {/* Attributes */}

      {attributes.length > 0 && (
        <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
          <div className="flex items-center gap-3">
            <Package size={19} className="text-[#1F5C45]" />

            <h2 className="text-base font-bold text-[#164536]">Product Attributes</h2>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {attributes.map(([key, value]) => (
              <div key={key} className="rounded-xl bg-[#F8FAF9] px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8A9990]">
                  {key}
                </p>

                <p className="mt-1 text-sm font-medium text-[#43564B]">{value}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Product Variants */}

      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#164536]">Product Variants</h2>

            <p className="mt-1 text-sm text-[#7A8981]">
              Manage pricing, stock, SKU, and variant-specific information.
            </p>
          </div>

          {!isVariantsLoading && (
            <span className="inline-flex w-fit items-center rounded-full bg-[#E8F1EC] px-3 py-1 text-xs font-semibold text-[#1F5C45]">
              {variants.length} variant
              {variants.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="mt-5">
          <ProductVariantList
            variants={variants}
            isLoading={isVariantsLoading}
            isFetching={isVariantsFetching}
          />
        </div>
      </section>
    </div>
  );
}

function InfoItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-[#8A9990]">{label}</p>

      <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[#43564B]">
        {icon && <span className="text-[#C5A46D]">{icon}</span>}

        {value}
      </div>
    </div>
  );
}

function formatValue(value: string) {
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
