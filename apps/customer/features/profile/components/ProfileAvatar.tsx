"use client";

import Image from "next/image";
import { Camera } from "lucide-react";

interface ProfileAvatarProps {
  imageUrl?: string;
  name: string;
  editable?: boolean;
  onEdit?: () => void;
}

export default function ProfileAvatar({
  imageUrl,
  name,
  editable = false,
  onEdit,
}: ProfileAvatarProps) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U";

  return (
    <div className="relative h-24 w-24">
      {/* Avatar */}

      <div
        className="
          relative
          flex
          h-24
          w-24
          items-center
          justify-center
          overflow-hidden
          rounded-full
          border
          border-[#C9D6CF]
          bg-[#E8F0EC]
        "
      >
        {imageUrl ? (
          <Image src={imageUrl} alt={name} fill sizes="96px" className="object-cover" />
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

      {/* Change Profile Photo */}

      {editable && (
        <button
          type="button"
          onClick={onEdit}
          aria-label="Change profile photo"
          className="
            absolute
            bottom-0
            right-0
            flex
            h-8
            w-8
            cursor-pointer
            items-center
            justify-center
            rounded-full
            border-2
            border-white
            text-[var(--color-primary)]
            text-white
            shadow-sm
            transition-all
            duration-200
            hover:bg-[#174936]
            hover:shadow-md
          "
        >
          <Camera className="h-4 w-4" strokeWidth={1.8} />
        </button>
      )}
    </div>
  );
}
