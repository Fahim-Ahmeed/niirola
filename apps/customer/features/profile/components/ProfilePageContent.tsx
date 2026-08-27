"use client";

import { useRouter } from "next/navigation";

import { useUserProfile } from "../hooks/useUserProfile";
import ProfileHeader from "./ProfileHeader";
import ProfileSummary from "./ProfileSummary";
import RecentOrderCard from "./RecentOrderCard";
import DefaultAddressCard from "./DefaultAddressCard";

import type { OrderStatus } from "@/features/order/types/order.types";

export default function ProfilePageContent() {
  const router = useRouter();

  const { user, summary, defaultAddress, recentOrder, isLoading, isError, refetch } =
    useUserProfile();

  // ------------------------------------
  // Loading
  // ------------------------------------

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Profile Header Skeleton */}
        <div className="h-28 animate-pulse rounded-2xl bg-gray-100" />

        {/* Summary Skeleton */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>

        {/* Content Skeleton */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl bg-gray-100" />
          <div className="h-80 animate-pulse rounded-2xl bg-gray-100" />
        </div>
      </div>
    );
  }

  // ------------------------------------
  // Error
  // ------------------------------------

  if (isError || !user || !summary) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border bg-white p-6 text-center">
        <h2 className="text-lg font-semibold">Unable to load your profile</h2>

        <p className="mt-2 text-sm text-gray-500">
          Something went wrong while loading your profile. Please try again.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="
            mt-4
            cursor-pointer
            rounded-xl
            bg-[#2F6B4F]
            px-5
            py-2.5
            text-sm
            font-medium
            text-white
            transition-colors
            hover:bg-[#24543E]
          "
        >
          Try Again
        </button>
      </div>
    );
  }

  // ------------------------------------
  // Navigation handlers
  // ------------------------------------

  /**
   * Recent Order -> Order Details
   *
   * Actual order route:
   * /order/:orderId
   */
  const handleViewOrder = (orderId: string) => {
    router.push(`/order/${orderId}`);
  };

  /**
   * Summary -> Orders page
   *
   * "All Orders" has no status query.
   */
  const handleViewAllOrders = () => {
    router.push("/order");
  };

  /**
   * Summary -> Filtered Orders
   *
   * Example:
   * Processing -> /order?status=processing
   * Delivered  -> /order?status=delivered
   * Cancelled  -> /order?status=cancelled
   */
  const handleViewOrderStatus = (status: OrderStatus) => {
    router.push(`/order?status=${status}`);
  };

  /**
   * Address summary -> Address page
   */
  const handleViewAddresses = () => {
    router.push("/addresses");
  };

  /**
   * Default address -> Edit address
   */
  const handleEditAddress = (addressId: string) => {
    router.push(`addresses/${addressId}/edit`);
  };

  /**
   * Profile header -> Edit profile
   */
  const handleEditProfile = () => {
    router.push("/profile/edit");
  };

  // ------------------------------------
  // UI
  // ------------------------------------

  return (
    <div className="space-y-6">
      {/* ==========================================
          PROFILE HEADER
          ========================================== */}

      <ProfileHeader user={user} onEdit={handleEditProfile} />

      {/* ==========================================
          ACCOUNT SUMMARY
          ========================================== */}

      <ProfileSummary
        summary={summary}
        onViewAllOrders={handleViewAllOrders}
        onViewOrderStatus={handleViewOrderStatus}
      />

      {/* ==========================================
          RECENT ORDER + DEFAULT ADDRESS
          ========================================== */}

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentOrderCard order={recentOrder} onViewOrder={handleViewOrder} />

        <DefaultAddressCard
          address={defaultAddress}
          onViewAddresses={handleViewAddresses}
          onEditAddress={handleEditAddress}
        />
      </div>
    </div>
  );
}
