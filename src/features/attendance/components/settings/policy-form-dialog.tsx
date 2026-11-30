"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { Button, Checkbox, Dialog, Field, FormError, Input } from "@/components/ui";
import { cn, dateOnly, toApiDate } from "@/lib/utils";
import { useSavePolicy } from "../../api/settings";
import { WEEKDAYS } from "../../constants";
import { blankToUndef, policySchema, type PolicyInput } from "../../schemas";
import type { AttendancePolicy, PolicyPayload } from "../../types";

const blankOverrides = () => WEEKDAYS.map((_, weekday) => ({ weekday, inTime: "", workingHours: undefined }));

const DEFAULTS: PolicyInput = {
  name: "",
  effectiveFrom: toApiDate(new Date()),
  hasDifferentInTimes: false,
  discardWeekendAttendance: false,
  inTime: "09:00",
  workingHours: 9,
  delayBufferMinutes: 15,
  extremeDelayBufferMinutes: 60,
  earlyOutTime: "",
  breakTimeMinutes: 60,
  weekendDays: [5, 6],
  overrides: blankOverrides(),
};

/** Rebuild form values from the 7 stored day rows: the most common working day is the base schedule. */
function toFormValues(p: AttendancePolicy): PolicyInput {
  const working = p.days.filter((d) => d.dayType === "WORKING");
  const key = (d: (typeof working)[number]) => `${d.inTime}|${d.workingHours}`;
  const tally = new Map<string, number>();
  working.forEach((d) => tally.set(key(d), (tally.get(key(d)) ?? 0) + 1));
  const base = working.find((d) => tally.get(key(d)) === Math.max(...tally.values())) ?? p.days[0];

  return {
    name: p.name,
    effectiveFrom: dateOnly(p.effectiveFrom),
    hasDifferentInTimes: p.hasDifferentInTimes,
    discardWeekendAttendance: p.discardWeekendAttendance,
    inTime: base?.inTime ?? "09:00",
    workingHours: base?.workingHours ?? 8,
    delayBufferMinutes: base?.delayBufferMinutes ?? 0,
    extremeDelayBufferMinutes: base?.extremeDelayBufferMinutes ?? 0,
    earlyOutTime: base?.earlyOutTime ?? "",
    breakTimeMinutes: base?.breakTimeMinutes ?? 0,
    weekendDays: p.days.filter((d) => d.dayType === "WEEKEND").map((d) => d.weekday),
    overrides: WEEKDAYS.map((_, weekday) => {
      const d = working.find((w) => w.weekday === weekday);
      const differs = d && base && key(d) !== key(base);
      return { weekday, inTime: differs ? d.inTime : "", workingHours: differs ? d.workingHours : undefined };
    }),
  };
}

function toPayload(v: PolicyInput): PolicyPayload {
  const days = v.hasDifferentInTimes
    ? v.overrides
        .filter((o) => !v.weekendDays.includes(o.weekday) && (o.inTime || o.workingHours))
        .map((o) => ({ weekday: o.weekday, inTime: blankToUndef(o.inTime), workingHours: o.workingHours || undefined }))
    : undefined;
  return {
    name: v.name.trim(),
    effectiveFrom: v.effectiveFrom,
    hasDifferentInTimes: v.hasDifferentInTimes,
    discardWeekendAttendance: v.discardWeekendAttendance,
    schedule: {
      inTime: v.inTime,
      workingHours: v.workingHours,
      delayBufferMinutes: v.delayBufferMinutes,
      extremeDelayBufferMinutes: v.extremeDelayBufferMinutes,
      earlyOutTime: blankToUndef(v.earlyOutTime),
      breakTimeMinutes: v.breakTimeMinutes,
      weekendDays: v.weekendDays,
      days,
    },
  };
}

export function PolicyFormDialog({
  open,
  policy,
  onClose,
}: {
  open: boolean;
  policy: AttendancePolicy | null;
  onClose: () => void;
}) {
  const save = useSavePolicy();
  const form = useForm<PolicyInput>({
    resolver: zodResolver(policySchema),
    defaultValues: DEFAULTS,
    values: open ? (policy ? toFormValues(policy) : DEFAULTS) : undefined,
  });
  const { errors } = form.formState;
  const overrides = useFieldArray({ control: form.control, name: "overrides" });
  const weekendDays = form.watch("weekendDays") ?? [];
  const different = form.watch("hasDifferentInTimes");

  const toggleWeekend = (day: number) =>
    form.setValue(
      "weekendDays",
      weekendDays.includes(day) ? weekendDays.filter((d) => d !== day) : [...weekendDays, day].sort(),
      { shouldValidate: true },
    );

  const close = () => {
    save.reset();
    onClose();
  };

  const submit = form.handleSubmit((v) => save.mutate({ id: policy?.id, ...toPayload(v) }, { onSuccess: close }));
  const num = { valueAsNumber: true } as const;

  return (
    <Dialog
      open={open}
      onClose={close}
      size="lg"
      title={policy ? "Edit Attendance Policy" : "New Attendance Policy"}
      description="Office hours, lateness buffers and weekends. Applied to all 7 weekdays."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save Policy"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Policy Name" htmlFor="po-name" required error={errors.name?.message} className="sm:col-span-2">
          <Input id="po-name" placeholder="General Office 9-6" {...form.register("name")} />
        </Field>
        <Field label="Effective From" htmlFor="po-eff" required error={errors.effectiveFrom?.message}>
          <Input id="po-eff" type="date" {...form.register("effectiveFrom")} />
        </Field>

        <Field label="In Time" htmlFor="po-in" required error={errors.inTime?.message}>
          <Input id="po-in" type="time" {...form.register("inTime")} />
        </Field>
        <Field label="Working Hours" htmlFor="po-hours" required error={errors.workingHours?.message}>
          <Input id="po-hours" type="number" step="0.5" {...form.register("workingHours", num)} />
        </Field>
        <Field label="Early Out Time" htmlFor="po-early" hint="Blank = in time + working hours" error={errors.earlyOutTime?.message}>
          <Input id="po-early" type="time" {...form.register("earlyOutTime")} />
        </Field>
        <Field label="Delay Buffer (min)" htmlFor="po-delay" required error={errors.delayBufferMinutes?.message}>
          <Input id="po-delay" type="number" {...form.register("delayBufferMinutes", num)} />
        </Field>
        <Field label="Extreme Delay Buffer (min)" htmlFor="po-xdelay" required error={errors.extremeDelayBufferMinutes?.message}>
          <Input id="po-xdelay" type="number" {...form.register("extremeDelayBufferMinutes", num)} />
        </Field>
        <Field label="Break Time (min)" htmlFor="po-break" error={errors.breakTimeMinutes?.message}>
          <Input id="po-break" type="number" {...form.register("breakTimeMinutes", num)} />
        </Field>

        <Field label="Weekend Days" error={errors.weekendDays?.message} className="sm:col-span-3">
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((d, i) => (
              <button
                key={d}
                type="button"
                aria-pressed={weekendDays.includes(i)}
                onClick={() => toggleWeekend(i)}
                className={cn(
                  "rounded-pill border px-3 py-1 text-sm transition-colors",
                  weekendDays.includes(i) ? "border-primary bg-primary-25 text-primary" : "border-line text-ink-muted hover:border-ink-faint",
                )}
              >
                {d.slice(0, 3)}
              </button>
            ))}
          </div>
        </Field>

        <div className="flex flex-col gap-2 sm:col-span-3">
          <Checkbox id="po-diff" label="Different in time / hours on some weekdays" {...form.register("hasDifferentInTimes")} />
          <Checkbox id="po-discard" label="Discard attendance on weekends" {...form.register("discardWeekendAttendance")} />
        </div>

        {different && (
          <div className="rounded-sm border border-line sm:col-span-3">
            <p className="border-b border-line px-4 py-2 text-xs font-semibold text-ink-strong">
              Weekday overrides <span className="font-normal text-ink-muted">(leave blank to use the schedule above)</span>
            </p>
            <div className="divide-y divide-line-soft">
              {overrides.fields.map((f, i) =>
                weekendDays.includes(f.weekday) ? null : (
                  <div key={f.id} className="grid grid-cols-3 items-center gap-3 px-4 py-2">
                    <span className="text-sm text-ink-body">{WEEKDAYS[f.weekday]}</span>
                    <Input type="time" aria-label={`${WEEKDAYS[f.weekday]} in time`} {...form.register(`overrides.${i}.inTime`)} />
                    <Input
                      type="number"
                      step="0.5"
                      placeholder="Hours"
                      aria-label={`${WEEKDAYS[f.weekday]} working hours`}
                      {...form.register(`overrides.${i}.workingHours`, {
                        setValueAs: (v) => (v === "" || v == null ? undefined : Number(v)),
                      })}
                    />
                  </div>
                ),
              )}
            </div>
          </div>
        )}

        <div className="sm:col-span-3">
          <FormError error={save.error} />
        </div>
      </form>
    </Dialog>
  );
}
