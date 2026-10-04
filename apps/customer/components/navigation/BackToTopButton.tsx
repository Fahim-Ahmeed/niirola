"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

interface BackToTopButtonProps {
  threshold?: number;
}

export default function BackToTopButton({ threshold = 600 }: BackToTopButtonProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > threshold);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [threshold]);

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleBackToTop}
      aria-label="Back to top"
      title="Back to top"
      className="
        fixed
        bottom-5
        right-5
        z-[60]
        flex
        h-11
        w-11
        cursor-pointer
        items-center
        justify-center
        rounded-full
        bg-gradient-to-br
        from-[var(--color-primary)]
        to-[var(--color-primary-hover)]
        text-white
        shadow-lg
        ring-1
        ring-black/5
        transition-all
        duration-200
        hover:from-[var(--color-primary-hover)]
        hover:to-[var(--color-secondary)]
        hover:shadow-xl
        focus:outline-none
        focus:ring-2
        focus:ring-[var(--color-primary)]
        focus:ring-offset-2
        active:scale-95
        sm:bottom-6
        sm:right-6
        sm:h-12
        sm:w-12
      "
    >
      <ArrowUp size={19} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
