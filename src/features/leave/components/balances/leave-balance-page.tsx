"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Badge, Button, Dialog, EmptyState, Field, FormError, Input, QueryState, SectionCard, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { EmployeePicker } from "@/features/employees";
import { useEmployeeBalances, useSaveBalance } from "../../api/setup";
import { balanceSchema, type BalanceInput } from "../../schemas";
import type { LeaveBalance } from "../../types";

function AdjustDialog({
  balance,
  employeeId,
  onClose,
}: {
  balance: LeaveBalance | null;
  employeeId: string;
  onClose: () => void;
}) {
  const save = useSaveBalance();
  const form = useForm<BalanceInput>({
    resolver: zodResolver(balanceSchema),
    values: balance
      ? { entitled: balance.entitled, carried: balance.carried, adjusted: balance.adjusted, remarks: "" }
      : undefined,
  });
  const { errors } = form.formState;
  const w = form.watch();
  const total = (Number.isFinite(w.entitled) ? (w.entitled ?? 0) : 0) + (w.carried || 0) + (w.adjusted || 0);

  const close = () => {
    save.reset();
    onClose();
  };

  const submit = form.handleSubmit((v) => {
    if (!balance) return;
    save.mutate(
      {
        employeeId,
        leaveTypeId: balance.leaveType.id,
        year: balance.year,
        entitled: v.entitled === null || Number.isNaN(v.entitled) ? null : v.entitled,
        carried: v.carried,
        adjusted: v.adjusted,
        remarks: v.remarks || undefined,
      },
      { onSuccess: close },
    );
  });

  return (
    <Dialog
      open={balance !== null}
      onClose={close}
      size="sm"
      title={`Adjust ${balance?.leaveType.name ?? ""} · ${balance?.year ?? ""}`}
      description="Taken and pending days always come from applications."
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
        <Field label="Entitled" htmlFor="ab-ent" hint="Blank = type default" error={errors.entitled?.message}>
          <Input
            id="ab-ent"
            type="number"
            step="0.5"
            {...form.register("entitled", { setValueAs: (v) => (v === "" || v === null ? null : Number(v)) })}
          />
        </Field>
        <Field label="Carried" htmlFor="ab-car" error={errors.carried?.message}>
          <Input id="ab-car" type="number" step="0.5" {...form.register("carried", { valueAsNumber: true })} />
        </Field>
        <Field label="Adjusted (±)" htmlFor="ab-adj" error={errors.adjusted?.message}>
          <Input id="ab-adj" type="number" step="0.5" {...form.register("adjusted", { valueAsNumber: true })} />
        </Field>
        <Field label="Remarks" htmlFor="ab-rem" className="col-span-3">
          <Input id="ab-rem" placeholder="e.g. Carry forward from last year" {...form.register("remarks")} />
        </Field>
        {balance && (
          <p className="col-span-3 rounded-sm bg-page-bg px-3 py-2 text-sm text-ink-body">
            New total <strong>{total}</strong> − taken {balance.taken} − pending {balance.pending} ={" "}
            <strong>{total - balance.taken - balance.pending}</strong> remaining
          </p>
        )}
        <div className="col-span-3">
          <FormError error={save.error} />
        </div>
      </form>
    </Dialog>
  );
}

/**
 * One employee's balance per leave type for a year. `editable` turns on the adjust action
 * (Leave Adjustment); without it the page is the read-only Employee Leave Balance report.
 */
export function LeaveBalancePage({ editable = false }: { editable?: boolean }) {
  const [employeeId, setEmployeeId] = useState("");
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [editing, setEditing] = useState<LeaveBalance | null>(null);
  const balances = useEmployeeBalances(employeeId || undefined, year);
  const rows = balances.data ?? [];

  return (
    <>
      <SectionCard
        title={editable ? "Leave Adjustment" : "Employee Leave Balance"}
        actions={
          <>
            <div className="w-72">
              <EmployeePicker value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="h-9" />
            </div>
            <div className="flex items-center">
              <Button variant="ghost" size="icon" aria-label="Previous year" onClick={() => setYear((y) => y - 1)}>
                <ChevronLeft className="size-4" />
              </Button>
              <span className="w-12 text-center text-sm font-semibold text-calendar-title">{year}</span>
              <Button variant="ghost" size="icon" aria-label="Next year" onClick={() => setYear((y) => y + 1)}>
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </>
        }
      >
        {!employeeId ? (
          <EmptyState message="Select an employee to see their leave balance" />
        ) : (
          <QueryState isLoading={balances.isLoading} error={balances.error} isEmpty={rows.length === 0} emptyMessage="No leave types set up">
            <Table>
              <THead>
                <tr>
                  <Th>{"Leave\nType"}</Th>
                  <Th>Entitled</Th>
                  <Th>Carried</Th>
                  <Th>Adjusted</Th>
                  <Th>Total</Th>
                  <Th>Taken</Th>
                  <Th>Pending</Th>
                  <Th>Remaining</Th>
                  {editable && <Th className="text-right">Adjust</Th>}
                </tr>
              </THead>
              <TBody>
                {rows.map((b) => (
                  <Tr key={b.leaveType.id}>
                    <Td>
                      <span className="font-medium text-ink">{b.leaveType.name}</span>
                      <span className="block text-xs">
                        {b.leaveType.code}
                        {b.leaveType.isUnpaid && " · unpaid"}
                        {!b.leaveType.isActive && " · inactive"}
                      </span>
                    </Td>
                    <Td>{b.entitled}</Td>
                    <Td>{b.carried}</Td>
                    <Td>{b.adjusted > 0 ? `+${b.adjusted}` : b.adjusted}</Td>
                    <Td className="font-medium text-ink">{b.total}</Td>
                    <Td>{b.taken}</Td>
                    <Td>{b.pending}</Td>
                    <Td>
                      <Badge>{b.remaining === null ? "No limit" : b.remaining}</Badge>
                    </Td>
                    {editable && (
                      <Td>
                        <div className="flex justify-end">
                          <Button variant="ghost" size="icon" aria-label={`Adjust ${b.leaveType.name}`} onClick={() => setEditing(b)}>
                            <Pencil className="size-4" />
                          </Button>
                        </div>
                      </Td>
                    )}
                  </Tr>
                ))}
              </TBody>
            </Table>
          </QueryState>
        )}
      </SectionCard>

      {editable && <AdjustDialog balance={editing} employeeId={employeeId} onClose={() => setEditing(null)} />}
    </>
  );
}

export function LeaveAdjustmentPage() {
  return <LeaveBalancePage editable />;
}
