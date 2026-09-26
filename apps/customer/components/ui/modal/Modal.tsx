"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import type { ModalOptions } from "./modal.types";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: React.ReactNode;
  options?: ModalOptions;
}

const sizeClasses = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
};

export default function Modal({ isOpen, onClose, content, options }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  const {
    title,
    description,
    size = "md",
    closeOnBackdropClick = true,
    closeOnEscape = true,
    showCloseButton = true,
  } = options ?? {};

  useEffect(() => {
    if (!isOpen || !closeOnEscape) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeOnEscape, onClose]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && closeOnBackdropClick) {
      onClose();
    }
  };

  return (
    <div
      className="
        fixed
        inset-0
        z-[100]
        flex
        items-center
        justify-center
        bg-black/40
        p-4
        backdrop-blur-[2px]
      "
      role="presentation"
      onMouseDown={handleBackdropClick}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "global-modal-title" : undefined}
        aria-describedby={description ? "global-modal-description" : undefined}
        className={`
          relative
          w-full
          ${sizeClasses[size]}
          overflow-hidden
          rounded-2xl
          border
          border-[#E8ECE8]
          bg-white
          shadow-2xl
        `}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* ==========================================
            HEADER
        ========================================== */}

        {(title || showCloseButton) && (
          <div
            className="
              flex
              items-start
              justify-between
              gap-4
              border-b
              border-[#E8ECE8]
              px-5
              py-4
              sm:px-6
              sm:py-5
            "
          >
            <div className="min-w-0">
              {title && (
                <h2
                  id="global-modal-title"
                  className="
                    text-lg
                    font-semibold
                    text-[var(--color-text)]
                  "
                >
                  {title}
                </h2>
              )}

              {description && (
                <p
                  id="global-modal-description"
                  className="
                    mt-1
                    text-sm
                    leading-5
                    text-[#6F8075]
                  "
                >
                  {description}
                </p>
              )}
            </div>

            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-full
                  text-[#6F8075]
                  transition-colors
                  hover:bg-[#F3F6F3]
                  hover:text-[#334139]
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[var(--color-primary)]/30
                "
              >
                <X size={18} strokeWidth={1.8} />
              </button>
            )}
          </div>
        )}

        {/* ==========================================
            CONTENT
        ========================================== */}

        <div className="px-5 py-5 sm:px-6 sm:py-6">{content}</div>
      </div>
    </div>
  );
}
