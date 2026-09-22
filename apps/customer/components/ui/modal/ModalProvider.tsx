"use client";

import { createContext, useCallback, useMemo, useState } from "react";

import Modal from "./Modal";

import type { ModalContextValue, ModalOptions } from "./modal.types";

interface ModalState {
  content: React.ReactNode;
  options?: ModalOptions;
}

interface ModalProviderProps {
  children: React.ReactNode;
}

export const ModalContext = createContext<ModalContextValue | undefined>(undefined);

export default function ModalProvider({ children }: ModalProviderProps) {
  const [modal, setModal] = useState<ModalState | null>(null);

  const openModal = useCallback((content: React.ReactNode, options?: ModalOptions) => {
    setModal({
      content,
      options,
    });
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
  }, []);

  const contextValue = useMemo(
    () => ({
      openModal,
      closeModal,
      isOpen: modal !== null,
    }),
    [openModal, closeModal, modal]
  );

  return (
    <ModalContext.Provider value={contextValue}>
      {children}

      <Modal
        isOpen={modal !== null}
        onClose={closeModal}
        content={modal?.content}
        options={modal?.options}
      />
    </ModalContext.Provider>
  );
}
