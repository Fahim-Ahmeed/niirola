import type { AdminPaymentStatus } from '../types/payment.types';

interface PaymentStatusBadgeProps {
  status: AdminPaymentStatus;
}

const STATUS_CONFIG: Record<
  AdminPaymentStatus,
  {
    label: string;
    className: string;
  }
> = {
  pending: {
    label: 'Pending',
    className: 'bg-[#FFF7E6] text-[#A66A00]',
  },
  paid: {
    label: 'Paid',
    className: 'bg-[#E8F1EC] text-[#1F5C45]',
  },
  failed: {
    label: 'Failed',
    className: 'bg-[#FDECEC] text-[#B42318]',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-[#F2F4F3] text-[#5F6D66]',
  },
  refunded: {
    label: 'Refunded',
    className: 'bg-[#F6E9E7] text-[#8F514B]',
  },
};

export default function PaymentStatusBadge({
  status,
}: PaymentStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${config.className}`}
    >
      {config.label}
    </span>
  );
}