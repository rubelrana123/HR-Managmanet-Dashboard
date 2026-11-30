"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Checkbox, Dialog, Field, FormError, Input, QueryState, SectionCard, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RequestStatusPill } from "@/components/shared/request-status-pill";
import { useDeleteLeaveType, useLeaveTypes, useSaveLeaveType } from "../../api/setup";
import { leaveTypeSchema, type LeaveTypeInput } from "../../schemas";
import type { LeaveType } from "../../types";

const DEFAULTS: LeaveTypeInput = { name: "", code: "", yearlyDays: 10, isUnpaid: false, isHalfDayAllowed: true, isActive: true };

function LeaveTypeDialog({ open, type, onClose }: { open: boolean; type: LeaveType | null; onClose: () => void }) {
  const save = useSaveLeaveType();
  const form = useForm<LeaveTypeInput>({
    resolver: zodResolver(leaveTypeSchema),
    defaultValues: DEFAULTS,
    values: open ? (type ? { ...type } : DEFAULTS) : undefined,
  });
  const { errors } = form.formState;
  const unpaid = form.watch("isUnpaid");

  const close = () => {
    save.reset();
    onClose();
  };

  const submit = form.handleSubmit((v) =>
    save.mutate({ id: type?.id, ...v, name: v.name.trim(), code: v.code.trim().toUpperCase() }, { onSuccess: close }),
  );

  return (
    <Dialog
      open={open}
      onClose={close}
      size="sm"
      title={type ? "Edit Leave Type" : "New Leave Type"}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-3 gap-4">
        <Field label="Name" htmlFor="lt-name" required error={errors.name?.message} className="col-span-2">
          <Input id="lt-name" placeholder="Casual leave" {...form.register("name")} />
        </Field>
        <Field label="Code" htmlFor="lt-code" required error={errors.code?.message}>
          <Input id="lt-code" placeholder="CL" className="uppercase" {...form.register("code")} />
        </Field>
        <Field
          label="Yearly Days"
          htmlFor="lt-days"
          hint={unpaid ? "Unpaid types have no limit" : "Default per calendar year"}
          error={errors.yearlyDays?.message}
          className="col-span-3"
        >
          <Input id="lt-days" type="number" step="0.5" disabled={unpaid} {...form.register("yearlyDays", { valueAsNumber: true })} />
        </Field>
        <div className="col-span-3 space-y-2">
          <Checkbox id="lt-unpaid" label="Unpaid (no balance limit)" {...form.register("isUnpaid")} />
          <Checkbox id="lt-half" label="Half day allowed" {...form.register("isHalfDayAllowed")} />
          <Checkbox id="lt-active" label="Active (employees can apply)" {...form.register("isActive")} />
        </div>
        <div className="col-span-3">
          <FormError error={save.error} />
        </div>
      </form>
    </Dialog>
  );
}

export function LeaveTypesPage() {
  const types = useLeaveTypes();
  const remove = useDeleteLeaveType();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<LeaveType | null>(null);
  const [deleting, setDeleting] = useState<LeaveType | null>(null);
  const rows = types.data ?? [];

  return (
    <>
      <SectionCard
        title="Leave Type"
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" /> New Leave Type
          </Button>
        }
      >
        <QueryState isLoading={types.isLoading} error={types.error} isEmpty={rows.length === 0} emptyMessage="No leave types yet">
          <Table>
            <THead>
              <tr>
                <Th>Code</Th>
                <Th>Name</Th>
                <Th>{"Yearly\nDays"}</Th>
                <Th>Paid</Th>
                <Th>{"Half\nDay"}</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((t) => (
                <Tr key={t.id}>
                  <Td className="font-semibold text-ink">{t.code}</Td>
                  <Td className="text-ink">{t.name}</Td>
                  <Td>{t.isUnpaid ? "—" : t.yearlyDays}</Td>
                  <Td>{t.isUnpaid ? "Unpaid" : "Paid"}</Td>
                  <Td>{t.isHalfDayAllowed ? "Yes" : "No"}</Td>
                  <Td>
                    <RequestStatusPill status={t.isActive ? "APPROVED" : "CANCELLED"} />
                  </Td>
                  <Td>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit"
                        onClick={() => {
                          setEditing(t);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setDeleting(t)}>
                        <Trash2 className="size-4 text-danger" />
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </QueryState>
      </SectionCard>

      <LeaveTypeDialog open={formOpen} type={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete leave type"
        isPending={remove.isPending}
        error={remove.error}
        onClose={() => {
          remove.reset();
          setDeleting(null);
        }}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      >
        <p>
          Delete <strong>{deleting?.name}</strong>? This is blocked while applications are pending; to stop new applications,
          mark it inactive instead. Only admins can delete.
        </p>
      </ConfirmDialog>
    </>
  );
}
