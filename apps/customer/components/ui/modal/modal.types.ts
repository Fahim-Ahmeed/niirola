export type ModalSize = "sm" | "md" | "lg";

export interface ModalOptions {
  title?: string;
  description?: string;
  size?: ModalSize;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
}

export interface ModalContextValue {
  openModal: (content: React.ReactNode, options?: ModalOptions) => void;

  closeModal: () => void;

  isOpen: boolean;
}
