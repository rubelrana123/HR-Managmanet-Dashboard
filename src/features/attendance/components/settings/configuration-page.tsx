"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button, Checkbox, Field, FormError, Input, QueryState, SectionCard } from "@/components/ui";
import { useAttendanceConfiguration, useUpdateConfiguration } from "../../api/settings";
import { configurationSchema, type ConfigurationInput } from "../../schemas";

export function ConfigurationPage() {
  const config = useAttendanceConfiguration();
  const update = useUpdateConfiguration();
  const form = useForm<ConfigurationInput>({
    resolver: zodResolver(configurationSchema),
    values: config.data
      ? {
          reconciliationDaysBack: config.data.reconciliationDaysBack,
          reconciliationMaxPerMonth: config.data.reconciliationMaxPerMonth,
          maxHoursCheckInToOut: config.data.maxHoursCheckInToOut,
          isPhotoMandatory: config.data.isPhotoMandatory,
        }
      : undefined,
  });
  const { errors, isDirty } = form.formState;
  const num = { valueAsNumber: true } as const;

  const submit = form.handleSubmit((v) => update.mutate(v, { onSuccess: () => form.reset(v) }));

  return (
    <SectionCard title="Attendance Configuration" className="max-w-3xl" bodyClassName="p-5">
      <QueryState isLoading={config.isLoading} error={config.error}>
        <form onSubmit={submit} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field
            label="Reconciliation Days Back"
            htmlFor="cf-days"
            hint="How many past days an employee can request a correction for (0–90)."
            error={errors.reconciliationDaysBack?.message}
          >
            <Input id="cf-days" type="number" {...form.register("reconciliationDaysBack", num)} />
          </Field>
          <Field
            label="Reconciliation Requests / Month"
            htmlFor="cf-max"
            hint="Per employee (0–31)."
            error={errors.reconciliationMaxPerMonth?.message}
          >
            <Input id="cf-max" type="number" {...form.register("reconciliationMaxPerMonth", num)} />
          </Field>
          <Field
            label="Max Hours Check-in → Check-out"
            htmlFor="cf-hours"
            hint="An OUT punch later than this starts a new day (1–24)."
            error={errors.maxHoursCheckInToOut?.message}
          >
            <Input id="cf-hours" type="number" {...form.register("maxHoursCheckInToOut", num)} />
          </Field>
          <div className="flex items-center sm:pt-7">
            <Checkbox id="cf-photo" label="Selfie photo mandatory for app punches" {...form.register("isPhotoMandatory")} />
          </div>
          <div className="space-y-3 sm:col-span-2">
            <FormError error={update.error} />
            {update.isSuccess && !isDirty && <p className="text-sm text-success-strong">Configuration saved.</p>}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" disabled={!isDirty} onClick={() => form.reset()}>
                Reset
              </Button>
              <Button type="submit" disabled={!isDirty || update.isPending}>
                {update.isPending ? "Saving…" : "Save Changes"}
              </Button>
            </div>
            <p className="text-xs text-ink-muted">Only company admins can change these settings.</p>
          </div>
        </form>
      </QueryState>
    </SectionCard>
  );
}
