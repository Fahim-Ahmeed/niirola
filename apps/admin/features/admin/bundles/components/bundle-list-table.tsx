'use client';

import Link from 'next/link';

import type { AdminBundle } from '../types/bundle.types';

interface BundleListTableProps {
  bundles: AdminBundle[];
}

const formatPrice = (price: number) => {
  return `৳${price.toLocaleString('en-BD')}`;
};

const getStatusClasses = (status: AdminBundle['status']) => {
  switch (status) {
    case 'active':
      return 'bg-[#E8F1EC] text-[#1F5C45]';

    case 'inactive':
      return 'bg-gray-100 text-gray-700';

    case 'draft':
      return 'bg-[#F4EEDF] text-[#9E7D4C]';

    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const formatStatus = (status: AdminBundle['status']) => {
  return status.charAt(0).toUpperCase() + status.slice(1);
};

export default function BundleListTable({ bundles }: BundleListTableProps) {
  if (bundles.length === 0) {
    return (
      <div className="rounded-xl border border-[#DCE5DF] bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-[#64756D]">No bundles found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#DCE5DF] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead className="border-b border-[#DCE5DF] bg-[#F8FAF9]">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-[#43564B]">Bundle</th>

              <th className="px-6 py-4 text-sm font-semibold text-[#43564B]">SKU</th>

              <th className="px-6 py-4 text-sm font-semibold text-[#43564B]">Items</th>

              <th className="px-6 py-4 text-sm font-semibold text-[#43564B]">Regular Price</th>

              <th className="px-6 py-4 text-sm font-semibold text-[#43564B]">Selling Price</th>

              <th className="px-6 py-4 text-sm font-semibold text-[#43564B]">Status</th>

              <th className="px-6 py-4 text-right text-sm font-semibold text-[#43564B]">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E4EAE6]">
            {bundles.map((bundle) => (
              <tr key={bundle._id} className="transition-colors hover:bg-[#F8FAF9]">
                <td className="px-6 py-4">
                  <Link
                    href={`/bundles/${bundle._id}`}
                    className="font-medium text-[#164536] hover:text-[#1F5C45] hover:underline"
                  >
                    {bundle.name}
                  </Link>
                </td>

                <td className="px-6 py-4 text-sm text-[#64756D]">{bundle.sku}</td>

                <td className="px-6 py-4 text-sm text-[#64756D]">{bundle.items.length}</td>

                <td className="px-6 py-4 text-sm text-[#64756D]">
                  {formatPrice(bundle.regularPrice)}
                </td>

                <td className="px-6 py-4 text-sm font-semibold text-[#164536]">
                  {formatPrice(bundle.sellingPrice)}
                </td>

                <td className="px-6 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                      bundle.status,
                    )}`}
                  >
                    {formatStatus(bundle.status)}
                  </span>
                </td>

                <td className="px-6 py-4 text-right">
                  <Link
                    href={`/bundles/${bundle._id}`}
                    className="text-sm font-semibold text-[#1F5C45] hover:text-[#164536] hover:underline"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
