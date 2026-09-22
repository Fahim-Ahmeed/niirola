export type ConfirmVariant = "danger" | "default";

export interface ConfirmOptions {
  title: string;
  description?: string;

  confirmText?: string;
  cancelText?: string;

  variant?: ConfirmVariant;

  onConfirm: () => void | Promise<void>;
}
