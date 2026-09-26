'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useGetAdminBundleByIdQuery, useGetBundleAvailabilityQuery } from '../api/bundle.api';
import BundleLifecycleActions from './bundle-lifecycle-actions';

interface BundleDetailsPageContentProps {
  bundleId: string;
}

const formatPrice = (price: number) => {
  return `৳${price.toLocaleString('en-BD')}`;
};

const formatDate = (date?: string) => {
  if (!date) return '—';

  return new Date(date).toLocaleString('en-BD', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const getStatusClasses = (status: string) => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-700';

    case 'inactive':
      return 'bg-gray-100 text-gray-700';

    case 'draft':
      return 'bg-yellow-100 text-yellow-700';

    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1);
};

export default function BundleDetailsPageContent({ bundleId }: BundleDetailsPageContentProps) {
  const { data, isLoading, isError } = useGetAdminBundleByIdQuery(bundleId);

  const { data: availabilityData, isLoading: isAvailabilityLoading } =
    useGetBundleAvailabilityQuery(bundleId);

  if (isLoading) {
    return (
      <div className="rounded-lg border bg-white px-6 py-12 text-center">
        <p className="text-sm text-gray-500">Loading bundle...</p>
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="rounded-lg border bg-white px-6 py-12 text-center">
        <p className="text-sm text-red-600">Failed to load bundle.</p>

        <Link
          href="/bundles"
          className="mt-4 inline-block text-sm font-medium text-[#1F5C45] hover:underline"
        >
          Back to Bundles
        </Link>
      </div>
    );
  }

  const bundle = data.data;
  const availability = availabilityData?.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/bundles" className="text-sm font-medium text-[#1F5C45] hover:underline">
            ← Back to Bundles
          </Link>

          <h1 className="mt-3 text-2xl font-semibold text-gray-900">{bundle.name}</h1>

          <p className="mt-1 text-sm text-gray-500">SKU: {bundle.sku}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium ${getStatusClasses(
              bundle.status,
            )}`}
          >
            {formatStatus(bundle.status)}
          </span>

          <Link
            href={`/bundles/${bundle._id}/edit`}
            className="inline-flex items-center rounded-lg border border-[#DCE5DF] bg-white px-4 py-2 text-sm font-medium text-[#164536] transition hover:bg-[#F8FAF9]"
          >
            Edit Bundle
          </Link>

          <BundleLifecycleActions bundleId={bundle._id} status={bundle.status} />
        </div>
      </div>

      {/* Basic Information */}
      <section className="rounded-lg border bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Basic Information</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase text-gray-400">Name</p>
            <p className="mt-1 text-sm text-gray-900">{bundle.name}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">Slug</p>
            <p className="mt-1 break-all text-sm text-gray-900">{bundle.slug}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">SKU</p>
            <p className="mt-1 text-sm text-gray-900">{bundle.sku}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">Start Date</p>
            <p className="mt-1 text-sm text-gray-900">{formatDate(bundle.startAt)}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">End Date</p>
            <p className="mt-1 text-sm text-gray-900">{formatDate(bundle.endAt)}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">Created</p>
            <p className="mt-1 text-sm text-gray-900">{formatDate(bundle.createdAt)}</p>
          </div>
        </div>

        {bundle.description && (
          <div className="mt-5 border-t pt-5">
            <p className="text-xs font-medium uppercase text-gray-400">Description</p>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
              {bundle.description}
            </p>
          </div>
        )}
      </section>

      {/* Pricing */}
      <section className="rounded-lg border bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Pricing</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase text-gray-400">Regular Price</p>

            <p className="mt-1 text-xl font-semibold text-gray-700">
              {formatPrice(bundle.regularPrice)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">Selling Price</p>

            <p className="mt-1 text-xl font-semibold text-[#1F5C45]">
              {formatPrice(bundle.sellingPrice)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">Customer Savings</p>

            <p className="mt-1 text-xl font-semibold text-gray-900">
              {formatPrice(Math.max(bundle.regularPrice - bundle.sellingPrice, 0))}
            </p>
          </div>
        </div>
      </section>

      {/* Availability */}
      <section className="rounded-lg border bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Availability</h2>

        {isAvailabilityLoading ? (
          <p className="mt-4 text-sm text-gray-500">Checking availability...</p>
        ) : availability ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase text-gray-400">Available Quantity</p>

              <p className="mt-1 text-xl font-semibold text-gray-900">
                {availability.availableQuantity}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-gray-400">Availability Status</p>

              <p
                className={`mt-1 text-sm font-medium ${
                  availability.isAvailable ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {availability.isAvailable ? 'Available' : 'Out of Stock'}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-500">Availability information unavailable.</p>
        )}

        {availability?.limitingVariant && (
          <div className="mt-5 rounded-md bg-gray-50 p-4">
            <p className="text-xs font-medium uppercase text-gray-400">Limiting Variant</p>

            <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
              <p>
                <span className="text-gray-500">SKU:</span> {availability.limitingVariant.sku}
              </p>

              <p>
                <span className="text-gray-500">Stock:</span>{' '}
                {availability.limitingVariant.stockQuantity}
              </p>

              <p>
                <span className="text-gray-500">Required:</span>{' '}
                {availability.limitingVariant.requiredQuantity}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Bundle Items */}
      <section className="rounded-lg border bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Bundle Items</h2>

        {bundle.items.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">No items found.</p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">Variant</th>

                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">SKU</th>

                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">Unit Price</th>

                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">Quantity</th>

                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    Subtotal
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {bundle.items.map((item, index) => {
                  const variant =
                    typeof item.productVariant === 'string' ? null : item.productVariant;

                  return (
                    <tr key={`${item.productVariant}-${index}`}>
                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-gray-900">
                          {variant?.product && typeof variant.product !== 'string'
                            ? variant.product.name
                            : 'Product Variant'}
                        </p>

                        {variant?.product && typeof variant.product !== 'string' && (
                          <p className="mt-1 text-xs text-gray-500">{variant.product.slug}</p>
                        )}
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600">{variant?.sku ?? '—'}</td>

                      <td className="px-4 py-4 text-sm text-gray-600">
                        {variant ? formatPrice(variant.price) : '—'}
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600">{item.quantity}</td>

                      <td className="px-4 py-4 text-right text-sm font-medium text-gray-900">
                        {variant ? formatPrice(variant.price * item.quantity) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Images */}
      {bundle.images.length > 0 && (
        <section className="rounded-lg border bg-white p-6">
          <h2 className="text-lg font-semibold text-gray-900">Images</h2>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {bundle.images.map((image) => (
              <div
                key={`${image.mediaId}-${image.sortOrder}`}
                className="overflow-hidden rounded-lg border bg-gray-50"
              >
                <div className="aspect-square">
                  <Image
                    src={image.url}
                    alt={image.alt || bundle.name}
                    width={700}
                    height={700}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>

                {image.isPrimary && (
                  <div className="border-t px-3 py-2 text-xs font-medium text-[#1F5C45]">
                    Primary
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
