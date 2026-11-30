"use client";

import { useState, type ReactNode } from "react";
import { Button, Dialog, Field, FormError, Textarea } from "@/components/ui";

export type Decision = "APPROVED" | "REJECTED";

interface DecisionDialogProps {
  decision: Decision | null;
  onClose: () => void;
  onConfirm: (remarks: string) => void;
  isPending: boolean;
  error: unknown;
  summary: ReactNode;
}

/** Approve / reject with optional remarks. Shared by punch approvals and reconciliation. */
export function DecisionDialog({ decision, onClose, onConfirm, isPending, error, summary }: DecisionDialogProps) {
  const [remarks, setRemarks] = useState("");
  const approve = decision === "APPROVED";

  const close = () => {
    setRemarks("");
    onClose();
  };

  return (
    <Dialog
      open={decision !== null}
      onClose={close}
      size="sm"
      title={approve ? "Approve request" : "Reject request"}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button
            onClick={() => onConfirm(remarks.trim())}
            disabled={isPending}
            className={approve ? undefined : "bg-danger hover:bg-danger/90"}
          >
            {isPending ? "Saving…" : approve ? "Approve" : "Reject"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-sm bg-page-bg p-3 text-sm text-ink-body">{summary}</div>
        <Field label="Remarks" htmlFor="decision-remarks">
          <Textarea
            id="decision-remarks"
            value={remarks}
            maxLength={255}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder={approve ? "Optional" : "Why is this rejected?"}
          />
        </Field>
        <FormError error={error} />
      </div>
    </Dialog>
  );
}
