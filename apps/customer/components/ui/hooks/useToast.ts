"use client";

import { toast } from "sonner";

import type { ToastApi, ToastOptions } from "@/components/ui/toast/toast.types";

const normalizeOptions = (options?: ToastOptions) => {
  if (!options) {
    return undefined;
  }

  const { description, duration, id } = options;

  return {
    description,
    duration,
    id,
  };
};

export function useToast(): ToastApi {
  return {
    success: (message, options) => toast.success(message, normalizeOptions(options)),

    error: (message, options) => toast.error(message, normalizeOptions(options)),

    info: (message, options) => toast.info(message, normalizeOptions(options)),

    warning: (message, options) => toast.warning(message, normalizeOptions(options)),

    loading: (message, options) => toast.loading(message, normalizeOptions(options)),

    dismiss: (toastId) => toast.dismiss(toastId),
  };
}
