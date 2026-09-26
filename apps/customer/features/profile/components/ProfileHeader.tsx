"use client";

import Image from "next/image";
import { UserProfile } from "@/store/api/userApi";

interface ProfileHeaderProps {
  user: UserProfile;
  onEdit?: () => void;
}

export default function ProfileHeader({ user, onEdit }: ProfileHeaderProps) {
  const profileImageUrl = user.profileImage?.url;

  const initials =
    user.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "U";

  return (
    <section
      className="
        flex
        flex-col
        gap-4
        rounded-2xl
        border
        border-[#E5EAE6]
        bg-white
        p-5
        sm:flex-row
        sm:items-center
        sm:justify-between
      "
    >
      {/* =================================================
          USER INFORMATION
      ================================================= */}

      <div className="flex items-center gap-4">
        {/* Avatar */}

        <div
          className="
            relative
            h-20
            w-20
            shrink-0
            overflow-hidden
            rounded-full
            border
            border-[#C9D6CF]
            bg-[#E8F0EC]
          "
        >
          {profileImageUrl ? (
            <Image
              src={profileImageUrl}
              alt={`${user.name}'s profile`}
              fill
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <div
              className="
                flex
                h-full
                w-full
                items-center
                justify-center
                text-xl
                font-semibold
                text-[var(--color-primary)]
              "
            >
              {initials}
            </div>
          )}
        </div>

        {/* User information */}

        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold text-[var(--color-text)]">{user.name}</h1>

          <p className="mt-0.5 truncate text-sm text-[#64766A]">{user.email}</p>

          <div className="mt-2 flex items-center gap-2">
            {/* Role */}

            <span className="text-xs capitalize text-[#64766A]">{user.role}</span>

            {/* Verified */}

            {user.isEmailVerified && (
              <>
                <span className="text-xs text-[#B7C1BB]">•</span>

                <span
                  className="
                    inline-flex
                    items-center
                    gap-1
                    rounded-full
                    bg-[#E8F0EC]
                    px-2
                    py-0.5
                    text-xs
                    font-medium
                    text-[var(--color-primary)]
                  "
                >
                  <span className="text-[10px]">✓</span>
                  Verified
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* =================================================
          EDIT PROFILE
      ================================================= */}

      <button
        type="button"
        onClick={onEdit}
        className="
          cursor-pointer
          rounded-lg
          border
          border-[#C9D6CF]
          px-4
          py-2
          text-sm
          font-medium
          text-[var(--color-primary)]
          transition-all
          duration-200
          hover:border-[var(--color-primary)]
          hover:bg-[#F1F6F3]
        "
      >
        Edit Profile
      </button>
    </section>
  );
}
