export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastOptions {
  description?: string;
  duration?: number;
  id?: string | number;
}

export interface ToastApi {
  success: (message: string, options?: ToastOptions) => string | number;

  error: (message: string, options?: ToastOptions) => string | number;

  info: (message: string, options?: ToastOptions) => string | number;

  warning: (message: string, options?: ToastOptions) => string | number;

  loading: (message: string, options?: ToastOptions) => string | number;

  dismiss: (toastId?: string | number) => void;
}
