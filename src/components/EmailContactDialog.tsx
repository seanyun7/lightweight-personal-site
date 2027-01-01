"use client";

import { Check, Copy, Mail, X } from "lucide-react";
import { useId, useState } from "react";
import { useModalDialog } from "@/components/useModalDialog";
import { profile } from "@/data/site";
import { AcidActionContent } from "@/components/AcidActionContent";

const CONTACT_EMAIL = profile.email;

type EmailContactDialogProps = {
  className: string;
  iconSize?: number;
};

export function EmailContactDialog({
  className,
  iconSize = 17
}: EmailContactDialogProps) {
  const titleId = useId();
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const {
    closeButtonRef,
    closeDialog,
    closeOnBackdrop,
    closeOnEscape,
    dialogRef,
    openDialog,
    restoreFocus,
    triggerRef
  } = useModalDialog();

  function openContactDialog() {
    setCopyStatus("idle");
    openDialog();
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label="Email"
        className={className}
        onClick={openContactDialog}
        ref={triggerRef}
        title="Email"
        type="button"
      >
        <AcidActionContent label="Email" icon={<Mail size={iconSize} />} />
      </button>

      <dialog
        aria-labelledby={titleId}
        aria-modal="true"
        className="subscribe-dialog"
        onClick={closeOnBackdrop}
        onClose={restoreFocus}
        onKeyDown={closeOnEscape}
        ref={dialogRef}
      >
        <div className="subscribe-dialog-card email-dialog-card">
          <button
            aria-label="Close email dialog"
            className="subscribe-dialog-close"
            onClick={closeDialog}
            ref={closeButtonRef}
            type="button"
          >
            <X aria-hidden="true" size={19} />
          </button>

          <div className="subscribe-dialog-heading">
            <h2 id={titleId}>Email</h2>
          </div>

          {!CONTACT_EMAIL ? (
            <p>This demo has no email address. Add yours in <code>src/data/site.ts</code> to enable copying.</p>
          ) : (
            <div className="email-copy-row">
              <span className="email-copy-address">{CONTACT_EMAIL}</span>
              <button className="email-copy-button" onClick={copyEmail} type="button">
                {copyStatus === "copied" ? (
                  <Check aria-hidden="true" size={16} />
                ) : (
                  <Copy aria-hidden="true" size={16} />
                )}
                {copyStatus === "copied" ? "Copied" : copyStatus === "error" ? "Try again" : "Copy"}
              </button>
            </div>
          )}

          <p aria-live="polite" className="sr-only">
            {copyStatus === "copied"
              ? "Email address copied to clipboard."
              : copyStatus === "error"
                ? "Unable to copy the email address."
                : ""}
          </p>
        </div>
      </dialog>
    </>
  );
}
