"use client";

import { useCallback, useRef, type KeyboardEvent, type MouseEvent } from "react";

export function useModalDialog() {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const restoreFocus = useCallback(() => {
    triggerRef.current?.focus();
  }, []);

  const openDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
      return;
    }

    dialog.setAttribute("data-dialog-fallback", "true");
    dialog.setAttribute("open", "");
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());
  }, []);

  const closeDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (dialog.dataset.dialogFallback) {
      dialog.removeAttribute("data-dialog-fallback");
      dialog.removeAttribute("open");
      restoreFocus();
      return;
    }

    dialog.close();
  }, [restoreFocus]);

  const closeOnBackdrop = useCallback((event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) closeDialog();
  }, [closeDialog]);

  const closeOnEscape = useCallback((event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    closeDialog();
  }, [closeDialog]);

  return {
    closeButtonRef,
    closeDialog,
    closeOnBackdrop,
    closeOnEscape,
    dialogRef,
    openDialog,
    restoreFocus,
    triggerRef
  };
}
