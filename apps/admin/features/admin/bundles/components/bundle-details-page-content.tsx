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

  const limitingVariant = availability?.limitingVariant;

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
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Availability</h2>

          <p className="mt-1 text-sm text-gray-500">
            Shows how many complete bundles can currently be fulfilled based on component stock.
          </p>
        </div>

        {isAvailabilityLoading ? (
          <p className="mt-4 text-sm text-gray-500">Checking availability...</p>
        ) : availability ? (
          <div className="mt-5 space-y-5">
            {/* Availability Summary */}
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Available Quantity */}
              <div className="rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#64756D]">
                  Available Quantity
                </p>

                <p className="mt-2 text-2xl font-bold text-[#164536]">
                  {availability.availableQuantity}
                </p>

                <p className="mt-1 text-xs leading-5 text-[#64756D]">
                  Complete bundles currently available for fulfillment.
                </p>
              </div>

              {/* Availability Status */}
              <div className="rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#64756D]">
                  Availability Status
                </p>

                <div className="mt-2">
                  {availability.isAvailable ? (
                    <span className="inline-flex items-center rounded-full bg-[#E8F1EC] px-3 py-1.5 text-sm font-semibold text-[#164536]">
                      Available
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[#F6E9E7] px-3 py-1.5 text-sm font-semibold text-[#8F514B]">
                      Out of Stock
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs leading-5 text-[#64756D]">
                  {availability.isAvailable
                    ? 'The bundle can currently be fulfilled.'
                    : 'One or more required variants cannot currently fulfill the bundle.'}
                </p>
              </div>
            </div>

            {/* Limiting Variant */}
            {limitingVariant && (
              <div className="rounded-xl border border-[#DCE5DF] bg-white p-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#164536]">Limiting Variant</p>

                    <p className="mt-1 text-xs leading-5 text-[#64756D]">
                      This component currently determines the maximum number of complete bundles
                      that can be fulfilled.
                    </p>
                  </div>

                  <span className="mt-2 inline-flex w-fit rounded-full bg-[#F1F4F2] px-3 py-1 text-xs font-semibold text-[#43564B] sm:mt-0">
                    Bottleneck
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {/* SKU */}
                  <div className="rounded-lg bg-[#F8FAF9] p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#7A8981]">
                      SKU
                    </p>

                    <p className="mt-1 break-all text-sm font-semibold text-[#164536]">
                      {limitingVariant.sku}
                    </p>
                  </div>

                  {/* Stock */}
                  <div className="rounded-lg bg-[#F8FAF9] p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#7A8981]">
                      Current Stock
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#164536]">
                      {limitingVariant.stockQuantity}
                    </p>
                  </div>

                  {/* Required */}
                  <div className="rounded-lg bg-[#F8FAF9] p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#7A8981]">
                      Required / Bundle
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#164536]">
                      {limitingVariant.requiredQuantity}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-[#E4EAE6] bg-[#FAFBFA] px-4 py-3">
                  <p className="text-xs leading-5 text-[#52665B]">
                    This variant supports approximately{' '}
                    <span className="font-semibold text-[#164536]">
                      {Math.floor(limitingVariant.stockQuantity / limitingVariant.requiredQuantity)}
                    </span>{' '}
                    complete bundle
                    {Math.floor(
                      limitingVariant.stockQuantity / limitingVariant.requiredQuantity,
                    ) === 1
                      ? ''
                      : 's'}{' '}
                    at the current stock level.
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-500">Availability information unavailable.</p>
        )}
      </section>

      {/* Bundle Items */}
      <section className="rounded-lg border bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Bundle Items</h2>

        {bundle.items.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">No items found.</p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">Variant</th>

                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">SKU</th>

                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">Unit Price</th>

                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">Quantity</th>

                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">Status</th>

                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    Subtotal
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {bundle.items.map((item, index) => {
                  const variant =
                    typeof item.productVariant === 'string' ? null : item.productVariant;

                  const isInactive = variant ? !variant.isActive : false;

                  const isOutOfStock = variant ? variant.stockQuantity <= 0 : false;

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

                      <td className="px-4 py-4">
                        {!variant ? (
                          <span className="text-xs font-medium text-gray-400">Unknown</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {isInactive && (
                              <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                Inactive
                              </span>
                            )}

                            {isOutOfStock && (
                              <span className="inline-flex rounded-full bg-[#F6E9E7] px-2.5 py-1 text-xs font-semibold text-[#8F514B]">
                                Out of Stock
                              </span>
                            )}

                            {!isInactive && !isOutOfStock && (
                              <span className="inline-flex rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-semibold text-[#164536]">
                                Available
                              </span>
                            )}
                          </div>
                        )}
                      </td>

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
