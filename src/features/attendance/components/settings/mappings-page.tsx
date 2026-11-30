"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Dialog, Field, FormError, FormSelect, Input, QueryState, SectionCard, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { useBranches, useDepartments } from "@/features/organization";
import { formatLongDate, toApiDate } from "@/lib/utils";
import { useCreateMapping, useDeleteMapping, usePolicies, usePolicyMappings } from "../../api/settings";
import { blankToUndef, mappingSchema, type MappingInput } from "../../schemas";
import type { PolicyMapping } from "../../types";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { employeeName } from "@/components/shared/employee-cell";
import { EmployeePicker } from "@/features/employees";

function scopeLabel(m: PolicyMapping) {
  if (m.employee) return { level: "Employee", target: `${m.employee.employeeCode} — ${employeeName(m.employee)}` };
  if (m.department) return { level: "Department", target: m.department.name };
  if (m.branch) return { level: "Branch", target: m.branch.name };
  return { level: "Company", target: "Everyone" };
}

function MappingDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateMapping();
  const policies = usePolicies();
  const branches = useBranches();
  const departments = useDepartments();
  const form = useForm<MappingInput>({
    resolver: zodResolver(mappingSchema),
    defaultValues: { policyId: "", effectiveDate: toApiDate(new Date()), branchId: "", departmentId: "", employeeId: "" },
  });
  const { errors } = form.formState;

  const close = () => {
    form.reset();
    create.reset();
    onClose();
  };

  const submit = form.handleSubmit((v) =>
    create.mutate(
      {
        policyId: v.policyId,
        effectiveDate: v.effectiveDate,
        branchId: blankToUndef(v.branchId),
        departmentId: blankToUndef(v.departmentId),
        employeeId: blankToUndef(v.employeeId),
      },
      { onSuccess: close },
    ),
  );

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Map Policy"
      description="Leave branch, department and employee empty to apply to the whole company."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={create.isPending}>
            {create.isPending ? "Saving…" : "Save Mapping"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="Policy" htmlFor="mp-policy" required error={errors.policyId?.message}>
          <FormSelect
            id="mp-policy"
            placeholder="Select policy"
            options={(policies.data ?? []).map((p) => ({ label: p.name, value: p.id }))}
            {...form.register("policyId")}
          />
        </Field>
        <Field label="Effective Date" htmlFor="mp-date" required error={errors.effectiveDate?.message}>
          <Input id="mp-date" type="date" {...form.register("effectiveDate")} />
        </Field>
        <Field label="Branch" htmlFor="mp-branch">
          <FormSelect id="mp-branch" placeholder="Any branch" options={branches.data?.options ?? []} {...form.register("branchId")} />
        </Field>
        <Field label="Department" htmlFor="mp-dept">
          <FormSelect id="mp-dept" placeholder="Any department" options={departments.data?.options ?? []} {...form.register("departmentId")} />
        </Field>
        <Field label="Employee" htmlFor="mp-emp" className="col-span-2">
          <EmployeePicker id="mp-emp" placeholder="Any employee" {...form.register("employeeId")} />
        </Field>
        <p className="col-span-2 text-xs text-ink-muted">
          When several mappings match, the most specific wins: employee → department → branch → company; ties go to the latest
          effective date.
        </p>
        <div className="col-span-2">
          <FormError error={create.error} />
        </div>
      </form>
    </Dialog>
  );
}

export function MappingsPage() {
  const mappings = usePolicyMappings();
  const remove = useDeleteMapping();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState<PolicyMapping | null>(null);
  const rows = mappings.data ?? [];

  return (
    <>
      <SectionCard
        title="Policy Mapping"
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="size-4" /> Map Policy
          </Button>
        }
      >
        <QueryState isLoading={mappings.isLoading} error={mappings.error} isEmpty={rows.length === 0} emptyMessage="No mappings yet">
          <Table>
            <THead>
              <tr>
                <Th>Policy</Th>
                <Th>Applies To</Th>
                <Th>Level</Th>
                <Th>{"Effective\nDate"}</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((m) => {
                const scope = scopeLabel(m);
                return (
                  <Tr key={m.id}>
                    <Td className="font-medium text-ink">{m.policy.name}</Td>
                    <Td>{scope.target}</Td>
                    <Td>{scope.level}</Td>
                    <Td className="whitespace-nowrap">{formatLongDate(m.effectiveDate)}</Td>
                    <Td>
                      <div className="flex justify-end">
                        <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setDeleting(m)}>
                          <Trash2 className="size-4 text-danger" />
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        </QueryState>
      </SectionCard>

      <MappingDialog open={open} onClose={() => setOpen(false)} />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete mapping"
        isPending={remove.isPending}
        error={remove.error}
        onClose={() => {
          remove.reset();
          setDeleting(null);
        }}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      >
        <p>
          Remove <strong>{deleting?.policy.name}</strong> from {deleting && scopeLabel(deleting).target}?
        </p>
      </ConfirmDialog>
    </>
  );
}
