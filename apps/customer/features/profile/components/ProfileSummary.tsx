"use client";

import { ClipboardList, Clock3, CircleCheck, CircleX, Heart, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import type { OrderStatus } from "@/features/order/types/order.types";

interface ProfileSummaryProps {
  summary: {
    orders: number;
    processingOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    wishlistItems: number;
    addresses: number;
  };

  onViewAllOrders?: () => void;

  onViewOrderStatus?: (status: OrderStatus) => void;

  onViewWishlist?: () => void;

  onViewAddresses?: () => void;
}

interface SummaryItem {
  label: string;
  value: number;
  icon: React.ReactNode;
  className: string;
  onClick?: () => void;
}

export default function ProfileSummary({
  summary,
  onViewAllOrders,
  onViewOrderStatus,
  onViewWishlist,
}: ProfileSummaryProps) {
  const router = useRouter();
  const items: SummaryItem[] = [
    {
      label: "Orders",
      value: summary.orders,
      icon: <ClipboardList size={20} strokeWidth={1.8} />,
      className: "bg-[#E8F0EC] text-[var(--color-primary)]",
      onClick: onViewAllOrders,
    },
    {
      label: "Processing",
      value: summary.processingOrders,
      icon: <Clock3 size={20} strokeWidth={1.8} />,
      className: "bg-[#EDF2EF] text-[#52665B]",
      onClick: () => onViewOrderStatus?.("processing"),
    },
    {
      label: "Delivered",
      value: summary.deliveredOrders,
      icon: <CircleCheck size={20} strokeWidth={1.8} />,
      className: "bg-[#E3EEE8] text-[#174936]",
      onClick: () => onViewOrderStatus?.("delivered"),
    },
    {
      label: "Cancelled",
      value: summary.cancelledOrders,
      icon: <CircleX size={20} strokeWidth={1.8} />,
      className: "bg-[#F7ECEB] text-[#9A4B46]",
      onClick: () => onViewOrderStatus?.("cancelled"),
    },
    {
      label: "Wishlist",
      value: summary.wishlistItems,
      icon: <Heart size={20} strokeWidth={1.8} />,
      className: "bg-[#EEF2EF] text-[#315E4C]",
      onClick: onViewWishlist,
    },
    {
      label: "Addresses",
      value: summary.addresses,
      icon: <MapPin size={20} strokeWidth={1.8} />,
      className: "bg-[#EAF0ED] text-[#3E6251]",
      onClick: () => router.push("/address"),
    },
  ];

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-[var(--color-text)]">Account Overview</h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            disabled={!item.onClick}
            className="
              group
              rounded-2xl
              border
              border-[#E5EAE6]
              bg-white
              p-4
              text-left
              transition-all
              duration-200
              hover:-translate-y-0.5
              hover:border-[#C9D6CF]
              hover:shadow-[0_6px_16px_rgba(31,92,69,0.08)]
              disabled:cursor-default
              disabled:hover:translate-y-0
              disabled:hover:border-[#E5EAE6]
              disabled:hover:shadow-none
            "
          >
            {/* Icon */}

            <div
              className={`
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                ${item.className}
              `}
            >
              {item.icon}
            </div>

            {/* Label */}

            <p className="mt-3 text-sm text-[#64766A]">{item.label}</p>

            {/* Value */}

            <p className="mt-1 text-2xl font-semibold text-[var(--color-text)]">{item.value}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
