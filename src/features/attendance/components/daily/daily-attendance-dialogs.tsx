"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button, Dialog, Field, FormError, FormSelect, Input, QueryState, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { useDepartments } from "@/features/organization";
import { formatLongDate, formatTime, toApiDate } from "@/lib/utils";
import {
  useCreateDailyAttendance,
  useDailyAttendanceDetail,
  useProcessAttendance,
  useUpdateDailyAttendance,
} from "../../api/records";
import {
  blankToUndef,
  editTimesSchema,
  manualEntrySchema,
  processSchema,
  type EditTimesInput,
  type ManualEntryInput,
  type ProcessInput,
} from "../../schemas";
import type { DailyAttendance } from "../../types";
import { employeeName } from "@/components/shared/employee-cell";
import { EmployeePicker } from "@/features/employees";
import { RequestStatusPill } from "@/components/shared/request-status-pill";
import { FlagPill } from "../shared/flag-pill";

interface DialogProps {
  open: boolean;
  onClose: () => void;
}

export function ManualEntryDialog({ open, onClose }: DialogProps) {
  const create = useCreateDailyAttendance();
  const form = useForm<ManualEntryInput>({
    resolver: zodResolver(manualEntrySchema),
    defaultValues: { employeeId: "", attendanceDate: toApiDate(new Date()), inTime: "", outTime: "", remarks: "" },
  });
  const { errors } = form.formState;

  const close = () => {
    form.reset();
    create.reset();
    onClose();
  };

  const submit = form.handleSubmit((v) =>
    create.mutate(
      { ...v, inTime: blankToUndef(v.inTime), outTime: blankToUndef(v.outTime), remarks: blankToUndef(v.remarks) },
      { onSuccess: close },
    ),
  );

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Manual Attendance Entry"
      description="For a forgotten punch. The day is recalculated after saving."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={create.isPending}>
            {create.isPending ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="Employee" htmlFor="me-employee" required error={errors.employeeId?.message} className="col-span-2">
          <EmployeePicker id="me-employee" {...form.register("employeeId")} />
        </Field>
        <Field label="Date" htmlFor="me-date" required error={errors.attendanceDate?.message} className="col-span-2">
          <Input id="me-date" type="date" max={toApiDate(new Date())} {...form.register("attendanceDate")} />
        </Field>
        <Field label="In Time" htmlFor="me-in" error={errors.inTime?.message}>
          <Input id="me-in" type="time" {...form.register("inTime")} />
        </Field>
        <Field label="Out Time" htmlFor="me-out" error={errors.outTime?.message}>
          <Input id="me-out" type="time" {...form.register("outTime")} />
        </Field>
        <Field label="Remarks" htmlFor="me-remarks" className="col-span-2">
          <Input id="me-remarks" placeholder="e.g. Forgot to punch" {...form.register("remarks")} />
        </Field>
        <div className="col-span-2">
          <FormError error={create.error} />
        </div>
      </form>
    </Dialog>
  );
}

const toHHmm = (iso: string | null) => (iso ? formatTime(iso) : "");

export function EditTimesDialog({ record, onClose }: { record: DailyAttendance | null; onClose: () => void }) {
  const update = useUpdateDailyAttendance();
  const form = useForm<EditTimesInput>({
    resolver: zodResolver(editTimesSchema),
    values: record ? { inTime: toHHmm(record.inTime), outTime: toHHmm(record.outTime), remarks: record.remarks ?? "" } : undefined,
  });
  const { errors } = form.formState;

  const close = () => {
    update.reset();
    onClose();
  };

  const submit = form.handleSubmit((v) => {
    if (!record) return;
    update.mutate(
      { id: record.id, inTime: blankToUndef(v.inTime), outTime: blankToUndef(v.outTime), remarks: blankToUndef(v.remarks) },
      { onSuccess: close },
    );
  });

  return (
    <Dialog
      open={record !== null}
      onClose={close}
      size="sm"
      title="Edit In / Out Time"
      description={record ? `${employeeName(record.employee)} · ${formatLongDate(record.attendanceDate)}` : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={update.isPending}>
            {update.isPending ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="In Time" htmlFor="et-in" error={errors.inTime?.message}>
          <Input id="et-in" type="time" {...form.register("inTime")} />
        </Field>
        <Field label="Out Time" htmlFor="et-out" error={errors.outTime?.message}>
          <Input id="et-out" type="time" {...form.register("outTime")} />
        </Field>
        <Field label="Remarks" htmlFor="et-remarks" className="col-span-2">
          <Input id="et-remarks" {...form.register("remarks")} />
        </Field>
        <p className="col-span-2 text-xs text-ink-muted">
          Existing punches are kept as <em>discarded</em>; manual punches are added in their place.
        </p>
        <div className="col-span-2">
          <FormError error={update.error} />
        </div>
      </form>
    </Dialog>
  );
}

export function ProcessDialog({ open, onClose }: DialogProps) {
  const process = useProcessAttendance();
  const departments = useDepartments();
  const today = new Date();
  const form = useForm<ProcessInput>({
    resolver: zodResolver(processSchema),
    defaultValues: {
      fromDate: toApiDate(new Date(today.getFullYear(), today.getMonth(), 1)),
      toDate: toApiDate(today),
      departmentId: "",
    },
  });
  const { errors } = form.formState;

  const close = () => {
    process.reset();
    onClose();
  };

  const submit = form.handleSubmit((v) => process.mutate({ ...v, departmentId: blankToUndef(v.departmentId) }));
  const result = process.data?.data;

  return (
    <Dialog
      open={open}
      onClose={close}
      size="sm"
      title="Recalculate Attendance"
      description="Re-run the engine after changing a policy, mapping or holiday. Up to 31 days."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            {result ? "Done" : "Cancel"}
          </Button>
          <Button onClick={submit} disabled={process.isPending}>
            {process.isPending ? "Processing…" : "Recalculate"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="From" htmlFor="pr-from" required error={errors.fromDate?.message}>
          <Input id="pr-from" type="date" {...form.register("fromDate")} />
        </Field>
        <Field label="To" htmlFor="pr-to" required error={errors.toDate?.message}>
          <Input id="pr-to" type="date" {...form.register("toDate")} />
        </Field>
        <Field label="Department" htmlFor="pr-dept" className="col-span-2">
          <FormSelect id="pr-dept" options={departments.data?.options ?? []} placeholder="All departments" {...form.register("departmentId")} />
        </Field>
        <div className="col-span-2">
          <FormError error={process.error} />
          {result && (
            <p className="rounded-sm bg-success/10 px-3 py-2 text-sm text-success-strong">
              Processed {result.recordsProcessed} records for {result.employees} employees.
            </p>
          )}
        </div>
      </form>
    </Dialog>
  );
}

export function AttendanceDetailDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  const detail = useDailyAttendanceDetail(id);
  const d = detail.data;

  return (
    <Dialog
      open={id !== null}
      onClose={onClose}
      size="lg"
      title="Attendance Detail"
      description={d ? `${employeeName(d.employee)} · ${formatLongDate(d.attendanceDate)}` : undefined}
    >
      <QueryState isLoading={detail.isLoading} error={detail.error}>
        {d && (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              {[
                ["Status", <FlagPill key="f" flag={d.flag} />],
                ["Policy", d.attendancePolicy?.name ?? "—"],
                ["Policy hours", d.policyInTime ? `${d.policyInTime} – ${d.policyOutTime ?? "?"}` : "—"],
                ["Worked", `${Math.floor(d.workingMinutes / 60)}h ${d.workingMinutes % 60}m`],
                ["In", formatTime(d.inTime)],
                ["Out", formatTime(d.outTime)],
                ["Late", d.lateMinutes ? `${d.lateMinutes} min` : "—"],
                ["Early out", d.isEarlyOut ? `${d.earlyOutMinutes} min` : "—"],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <dt className="text-xs text-ink-muted">{label}</dt>
                  <dd className="mt-0.5 font-medium text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink">Punches</h3>
              <div className="overflow-hidden rounded-sm border border-line">
                <Table>
                  <THead>
                    <tr>
                      <Th>Time</Th>
                      <Th>Type</Th>
                      <Th>Source</Th>
                      <Th>Location</Th>
                      <Th>Status</Th>
                    </tr>
                  </THead>
                  <TBody>
                    {d.punches.length === 0 && (
                      <Tr>
                        <Td colSpan={5} className="py-4 text-center">
                          No punches
                        </Td>
                      </Tr>
                    )}
                    {d.punches.map((p) => (
                      <Tr key={p.id}>
                        <Td>{formatTime(p.punchTime)}</Td>
                        <Td>{p.punchType}</Td>
                        <Td>{p.source}</Td>
                        <Td className="max-w-56 truncate" title={p.address ?? undefined}>
                          {p.hotspot?.name ?? p.address ?? "—"}
                          {p.distanceMeters != null && ` · ${Math.round(p.distanceMeters)} m`}
                        </Td>
                        <Td>
                          <RequestStatusPill status={p.status} />
                        </Td>
                      </Tr>
                    ))}
                  </TBody>
                </Table>
              </div>
            </div>
            {d.remarks && <p className="text-sm text-ink-muted">Remarks: {d.remarks}</p>}
          </div>
        )}
      </QueryState>
    </Dialog>
  );
}
