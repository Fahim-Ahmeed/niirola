"use client";

import { Star } from "lucide-react";

interface ProductRatingProps {
  rating: number;
  reviewCount: number;
}

export default function ProductRating({ rating, reviewCount }: ProductRatingProps) {
  const normalizedRating = Math.min(Math.max(rating, 0), 5);

  return (
    <div className="flex items-center justify-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[0, 1, 2, 3, 4].map((index) => {
          const fillPercentage = Math.min(Math.max((normalizedRating - index) * 100, 0), 100);

          return (
            <span key={index} className="relative inline-block h-4 w-4">
              {/* Empty star */}
              <Star size={16} strokeWidth={1.8} className="absolute inset-0 text-[#B7C2BA]" />

              {/* Filled portion */}
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillPercentage}%` }}
              >
                <Star
                  size={16}
                  strokeWidth={1.8}
                  fill="currentColor"
                  className="text-[var(--color-accent)]"
                />
              </span>
            </span>
          );
        })}
      </div>

      <span className="text-xs text-[#6F8075]">({reviewCount})</span>
    </div>
  );
}
