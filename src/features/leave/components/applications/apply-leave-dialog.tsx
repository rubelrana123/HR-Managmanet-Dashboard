"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button, Dialog, Field, FormError, FormSelect, Input, Textarea, errorMessage } from "@/components/ui";
import { EmployeePicker } from "@/features/employees";
import { cn, formatShortDate, toApiDate } from "@/lib/utils";
import { useApplyLeave, useLeavePreview } from "../../api/applications";
import { useEmployeeBalances } from "../../api/setup";
import { applyLeaveSchema, type ApplyLeaveInput } from "../../schemas";
import { DAY_TYPE_LABEL, days } from "../../utils";

const today = () => toApiDate(new Date());

/**
 * HR / admin applies for an employee (backend `employeeId`). Leave types come from that
 * employee's balances, so only their company's active types are offered, with what's left.
 * A live preview shows the working-day count and catches balance / overlap errors early.
 */
export function ApplyLeaveDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const apply = useApplyLeave();
  const form = useForm<ApplyLeaveInput>({
    resolver: zodResolver(applyLeaveSchema),
    defaultValues: { employeeId: "", leaveTypeId: "", fromDate: today(), toDate: today(), dayType: "FULL", reason: "" },
  });
  const { errors } = form.formState;
  const v = form.watch();

  const balances = useEmployeeBalances(v.employeeId || undefined, Number(v.fromDate?.slice(0, 4)) || new Date().getFullYear());
  const types = (balances.data ?? []).filter((b) => b.leaveType.isActive);
  const selected = types.find((b) => b.leaveType.id === v.leaveTypeId);
  const singleDay = v.fromDate === v.toDate;
  const halfAllowed = singleDay && (selected?.leaveType.isHalfDayAllowed ?? false);

  const preview = useLeavePreview({
    employeeId: v.employeeId,
    leaveTypeId: v.leaveTypeId,
    fromDate: v.fromDate,
    toDate: v.toDate,
    dayType: halfAllowed ? v.dayType : "FULL",
  });

  const close = () => {
    form.reset();
    apply.reset();
    onClose();
  };

  const submit = form.handleSubmit((d) =>
    apply.mutate({ ...d, dayType: halfAllowed ? d.dayType : "FULL", reason: d.reason.trim() }, { onSuccess: close }),
  );

  return (
    <Dialog
      open={open}
      onClose={close}
      size="lg"
      title="Apply Leave"
      description="Submit a leave application on an employee's behalf. It goes to the approval queue as Pending."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={apply.isPending || !!preview.error}>
            {apply.isPending ? "Submitting…" : "Submit Application"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-1 gap-5 md:grid-cols-5">
        <div className="grid grid-cols-2 gap-4 md:col-span-3">
          <Field label="Employee" htmlFor="al-emp" required error={errors.employeeId?.message} className="col-span-2">
            <EmployeePicker
              id="al-emp"
              {...form.register("employeeId", { onChange: () => form.setValue("leaveTypeId", "") })}
            />
          </Field>
          <Field label="Leave Type" htmlFor="al-type" required error={errors.leaveTypeId?.message} className="col-span-2">
            <FormSelect
              id="al-type"
              disabled={!v.employeeId}
              placeholder={!v.employeeId ? "Select an employee first" : balances.isLoading ? "Loading…" : "Select leave type"}
              options={types.map((b) => ({
                value: b.leaveType.id,
                label: `${b.leaveType.name} (${b.leaveType.code}) — ${b.remaining === null ? "unpaid" : `${b.remaining} left`}`,
              }))}
              {...form.register("leaveTypeId")}
            />
          </Field>
          <Field label="From" htmlFor="al-from" required error={errors.fromDate?.message}>
            <Input
              id="al-from"
              type="date"
              {...form.register("fromDate", {
                onChange: (e) => e.target.value > form.getValues("toDate") && form.setValue("toDate", e.target.value),
              })}
            />
          </Field>
          <Field label="To" htmlFor="al-to" required error={errors.toDate?.message}>
            <Input id="al-to" type="date" min={v.fromDate} {...form.register("toDate")} />
          </Field>
          {halfAllowed && (
            <Field label="Day" error={errors.dayType?.message} className="col-span-2">
              <div className="flex gap-2">
                {(["FULL", "FIRST_HALF", "SECOND_HALF"] as const).map((t) => (
                  <label
                    key={t}
                    className={cn(
                      "cursor-pointer rounded-pill border px-3 py-1 text-sm",
                      v.dayType === t ? "border-primary bg-primary-25 text-primary" : "border-line text-ink-muted",
                    )}
                  >
                    <input type="radio" value={t} className="sr-only" {...form.register("dayType")} />
                    {DAY_TYPE_LABEL[t]}
                  </label>
                ))}
              </div>
            </Field>
          )}
          <Field label="Reason" htmlFor="al-reason" required error={errors.reason?.message} className="col-span-2">
            <Textarea id="al-reason" maxLength={500} placeholder="e.g. Family event" {...form.register("reason")} />
          </Field>
          <div className="col-span-2">
            <FormError error={apply.error} />
          </div>
        </div>

        {/* Live preview */}
        <aside className="rounded-sm bg-page-bg p-4 md:col-span-2">
          <h3 className="text-sm font-semibold text-ink-strong">Summary</h3>
          {!preview.data && !preview.error && !preview.isFetching && (
            <p className="mt-2 text-sm text-ink-muted">Pick an employee, leave type and dates to see the day count and balance.</p>
          )}
          {preview.isFetching && <p className="mt-2 text-sm text-ink-muted">Calculating…</p>}
          {preview.error && !preview.isFetching && (
            <p role="alert" className="mt-2 rounded-sm bg-danger/10 px-3 py-2 text-sm text-danger">
              {errorMessage(preview.error)}
            </p>
          )}
          {preview.data && !preview.isFetching && (
            <div className="mt-3 space-y-3 text-sm">
              <p>
                <span className="text-2xl font-semibold text-ink">{preview.data.dayCount}</span>{" "}
                <span className="text-ink-muted">working {preview.data.dayCount === 1 ? "day" : "days"}</span>
              </p>
              {preview.data.days.some((d) => !d.counted) && (
                <ul className="space-y-0.5 text-xs text-ink-muted">
                  {preview.data.days
                    .filter((d) => !d.counted)
                    .map((d) => (
                      <li key={d.date}>
                        {formatShortDate(d.date)} not counted{d.reason ? ` · ${d.reason}` : ""}
                      </li>
                    ))}
                </ul>
              )}
              <dl className="grid grid-cols-2 gap-y-1 border-t border-line pt-3">
                <dt className="text-ink-muted">Entitled</dt>
                <dd className="text-right text-ink">{days(preview.data.balance.total)}</dd>
                <dt className="text-ink-muted">Taken</dt>
                <dd className="text-right text-ink">{days(preview.data.balance.taken)}</dd>
                <dt className="text-ink-muted">Pending</dt>
                <dd className="text-right text-ink">{days(preview.data.balance.pending)}</dd>
                <dt className="font-medium text-ink-body">Remaining after</dt>
                <dd className="text-right font-semibold text-ink">
                  {preview.data.balance.remaining === null
                    ? "Unpaid"
                    : days(preview.data.balance.remaining - preview.data.dayCount)}
                </dd>
              </dl>
            </div>
          )}
        </aside>
      </form>
    </Dialog>
  );
}
