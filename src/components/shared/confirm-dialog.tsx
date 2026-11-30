"use client";

import { useState, type ReactNode } from "react";
import { Button, Dialog, Field, FormError, Textarea } from "@/components/ui";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel?: string;
  /** When set, a reason (min 3 chars) is required and passed to onConfirm. */
  requireReason?: boolean;
  isPending: boolean;
  error: unknown;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = "Delete",
  requireReason,
  isPending,
  error,
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  const [reason, setReason] = useState("");
  const invalid = requireReason && reason.trim().length < 3;

  const close = () => {
    setReason("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      size="sm"
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button
            className="bg-danger hover:bg-danger/90"
            disabled={isPending || invalid}
            onClick={() => onConfirm(reason.trim())}
          >
            {isPending ? "Working…" : confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm text-ink-body">
        {children}
        {requireReason && (
          <Field label="Reason" htmlFor="confirm-reason" required hint="At least 3 characters; kept in the deletion log.">
            <Textarea id="confirm-reason" value={reason} maxLength={255} onChange={(e) => setReason(e.target.value)} />
          </Field>
        )}
        <FormError error={error} />
      </div>
    </Dialog>
  );
}
