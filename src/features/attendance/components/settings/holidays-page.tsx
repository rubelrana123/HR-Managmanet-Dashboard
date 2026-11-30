"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Checkbox, Dialog, Field, FormError, Input, QueryState, SectionCard, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { useBranches, useDepartments } from "@/features/organization";
import { dateOnly, formatShortDate, toApiDate } from "@/lib/utils";
import { useDeleteHoliday, useHolidays, useSaveHoliday } from "../../api/settings";
import { holidaySchema, type HolidayInput } from "../../schemas";
import type { Holiday } from "../../types";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

function scopeText(h: Holiday) {
  if (h.scopes.length === 0) return "Everyone";
  return h.scopes.map((s) => s.branch?.name ?? s.department?.name).filter(Boolean).join(", ");
}

function toFormValues(h: Holiday | null): HolidayInput {
  const today = toApiDate(new Date());
  if (!h) return { description: "", fromDate: today, toDate: today, branchIds: [], departmentIds: [] };
  return {
    description: h.description,
    fromDate: dateOnly(h.fromDate),
    toDate: dateOnly(h.toDate),
    branchIds: h.scopes.flatMap((s) => (s.branch ? [s.branch.id] : [])),
    departmentIds: h.scopes.flatMap((s) => (s.department ? [s.department.id] : [])),
  };
}

function HolidayDialog({ open, holiday, onClose }: { open: boolean; holiday: Holiday | null; onClose: () => void }) {
  const save = useSaveHoliday();
  const branches = useBranches();
  const departments = useDepartments();
  const form = useForm<HolidayInput>({ resolver: zodResolver(holidaySchema), values: open ? toFormValues(holiday) : undefined });
  const { errors } = form.formState;

  const close = () => {
    save.reset();
    onClose();
  };

  const submit = form.handleSubmit((v) =>
    save.mutate(
      {
        id: holiday?.id,
        description: v.description.trim(),
        fromDate: v.fromDate,
        toDate: v.toDate,
        scopes: [...v.branchIds.map((branchId) => ({ branchId })), ...v.departmentIds.map((departmentId) => ({ departmentId }))],
      },
      { onSuccess: close },
    ),
  );

  const scopeList = (name: "branchIds" | "departmentIds", options: { label: string; value: string }[]) => (
    <div className="scrollbar-thin max-h-40 space-y-1.5 overflow-y-auto rounded-sm border border-line p-3">
      {options.length === 0 && <p className="text-xs text-ink-faint">None set up</p>}
      {options.map((o) => (
        <Checkbox key={o.value} id={`${name}-${o.value}`} value={o.value} label={o.label} {...form.register(name)} />
      ))}
    </div>
  );

  return (
    <Dialog
      open={open}
      onClose={close}
      title={holiday ? "Edit Holiday" : "New Holiday"}
      description="With no branch or department ticked, the holiday applies to everyone."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save Holiday"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="Description" htmlFor="ho-desc" required error={errors.description?.message} className="col-span-2">
          <Input id="ho-desc" placeholder="Victory Day" {...form.register("description")} />
        </Field>
        <Field label="From" htmlFor="ho-from" required error={errors.fromDate?.message}>
          <Input id="ho-from" type="date" {...form.register("fromDate")} />
        </Field>
        <Field label="To" htmlFor="ho-to" required error={errors.toDate?.message}>
          <Input id="ho-to" type="date" {...form.register("toDate")} />
        </Field>
        <Field label="Branches">{scopeList("branchIds", branches.data?.options ?? [])}</Field>
        <Field label="Departments">{scopeList("departmentIds", departments.data?.options ?? [])}</Field>
        <div className="col-span-2">
          <FormError error={save.error} />
        </div>
      </form>
    </Dialog>
  );
}

export function HolidaysPage() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const holidays = useHolidays(year);
  const remove = useDeleteHoliday();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [deleting, setDeleting] = useState<Holiday | null>(null);
  const rows = holidays.data ?? [];
  const totalDays = rows.reduce((s, h) => s + h.numberOfDays, 0);

  return (
    <>
      <SectionCard
        title={`Holidays · ${year}`}
        actions={
          <>
            <div className="flex items-center">
              <Button variant="ghost" size="icon" aria-label="Previous year" onClick={() => setYear((y) => y - 1)}>
                <ChevronLeft className="size-4" />
              </Button>
              <span className="w-12 text-center text-sm font-semibold text-calendar-title">{year}</span>
              <Button variant="ghost" size="icon" aria-label="Next year" onClick={() => setYear((y) => y + 1)}>
                <ChevronRight className="size-4" />
              </Button>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" /> New Holiday
            </Button>
          </>
        }
      >
        <QueryState isLoading={holidays.isLoading} error={holidays.error} isEmpty={rows.length === 0} emptyMessage={`No holidays in ${year}`}>
          <Table>
            <THead>
              <tr>
                <Th>Holiday</Th>
                <Th>From</Th>
                <Th>To</Th>
                <Th>Days</Th>
                <Th>{"Applies\nTo"}</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((h) => (
                <Tr key={h.id}>
                  <Td className="font-medium text-ink">{h.description}</Td>
                  <Td className="whitespace-nowrap">{formatShortDate(h.fromDate)}</Td>
                  <Td className="whitespace-nowrap">{formatShortDate(h.toDate)}</Td>
                  <Td>{h.numberOfDays}</Td>
                  <Td className="max-w-64 truncate">{scopeText(h)}</Td>
                  <Td>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit"
                        onClick={() => {
                          setEditing(h);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setDeleting(h)}>
                        <Trash2 className="size-4 text-danger" />
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
          <p className="border-t border-line px-5 py-3 text-sm text-ink-muted">
            {rows.length} holidays · {totalDays} days
          </p>
        </QueryState>
      </SectionCard>

      <HolidayDialog open={formOpen} holiday={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete holiday"
        isPending={remove.isPending}
        error={remove.error}
        onClose={() => {
          remove.reset();
          setDeleting(null);
        }}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      >
        <p>
          Delete <strong>{deleting?.description}</strong>? Run Recalculate on Daily Attendance if those days were already processed.
        </p>
      </ConfirmDialog>
    </>
  );
}
