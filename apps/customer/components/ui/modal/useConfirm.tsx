"use client";

import { useCallback } from "react";

import { useModal } from "@/components/ui/hooks/useModal";
import ConfirmModal from "./ConfirmModal";

import type { ConfirmOptions } from "./confirm.types";

export function useConfirm() {
  const { openModal, closeModal } = useModal();

  const confirm = useCallback(
    (options: ConfirmOptions) => {
      openModal(<ConfirmModal {...options} onClose={closeModal} />, {
        title: options.title,
        showCloseButton: false,
        closeOnBackdropClick: false,
        closeOnEscape: false,
        size: "sm",
      });
    },
    [openModal, closeModal]
  );

  return {
    confirm,
  };
}
