"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Plus, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Button,
  Dialog,
  Field,
  FormError,
  Input,
  Pagination,
  QueryState,
  SectionCard,
  Table,
  TBody,
  Tabs,
  Td,
  Textarea,
  Th,
  THead,
  Tr,
} from "@/components/ui";
import { DecisionDialog, type Decision } from "@/components/shared/decision-dialog";
import { EmployeeCell, employeeName } from "@/components/shared/employee-cell";
import { RequestStatusPill } from "@/components/shared/request-status-pill";
import { EmployeePicker } from "@/features/employees";
import { formatShortDate, toApiDate } from "@/lib/utils";
import { useApplyVisit, useDecideVisit, useVisitApplications } from "../../api/applications";
import { applyVisitSchema, type ApplyVisitInput } from "../../schemas";
import type { RequestStatus, VisitApplication } from "../../types";
import { dateSpan, days, visitSerial } from "../../utils";

const STATUS_TABS: { label: string; value: RequestStatus }[] = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Cancelled", value: "CANCELLED" },
];

function ApplyVisitDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const apply = useApplyVisit();
  const today = toApiDate(new Date());
  const form = useForm<ApplyVisitInput>({
    resolver: zodResolver(applyVisitSchema),
    defaultValues: { employeeId: "", fromDate: today, toDate: today, clientName: "", purpose: "" },
  });
  const { errors } = form.formState;

  const close = () => {
    form.reset();
    apply.reset();
    onClose();
  };

  const submit = form.handleSubmit((d) => apply.mutate(d, { onSuccess: close }));

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Apply Visit"
      description="Whole days at a client or site. Approved days count as Visit (V) instead of Absent; weekends and holidays are skipped."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={apply.isPending}>
            {apply.isPending ? "Submitting…" : "Submit Application"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="Employee" htmlFor="av-emp" required error={errors.employeeId?.message} className="col-span-2">
          <EmployeePicker id="av-emp" {...form.register("employeeId")} />
        </Field>
        <Field label="From" htmlFor="av-from" required error={errors.fromDate?.message}>
          <Input
            id="av-from"
            type="date"
            {...form.register("fromDate", {
              onChange: (e) => e.target.value > form.getValues("toDate") && form.setValue("toDate", e.target.value),
            })}
          />
        </Field>
        <Field label="To" htmlFor="av-to" required error={errors.toDate?.message}>
          <Input id="av-to" type="date" {...form.register("toDate")} />
        </Field>
        <Field label="Client / Place" htmlFor="av-client" required error={errors.clientName?.message} className="col-span-2">
          <Input id="av-client" placeholder="e.g. Acme Ltd, Chattogram" {...form.register("clientName")} />
        </Field>
        <Field label="Purpose" htmlFor="av-purpose" required error={errors.purpose?.message} className="col-span-2">
          <Textarea id="av-purpose" maxLength={500} {...form.register("purpose")} />
        </Field>
        <div className="col-span-2">
          <FormError error={apply.error} />
        </div>
      </form>
    </Dialog>
  );
}

export function VisitApplicationsPage() {
  const [status, setStatus] = useState<RequestStatus>("PENDING");
  const [page, setPage] = useState(1);
  const [applyOpen, setApplyOpen] = useState(false);
  const [target, setTarget] = useState<{ item: VisitApplication; decision: Decision } | null>(null);

  const query = useVisitApplications({ status, page, limit: 20 });
  const decide = useDecideVisit();
  const rows = query.data?.data ?? [];

  return (
    <>
      <SectionCard
        title="Visit Application"
        actions={
          <>
            <Tabs
              value={status}
              onChange={(s) => {
                setStatus(s);
                setPage(1);
              }}
              options={STATUS_TABS}
            />
            <Button size="sm" onClick={() => setApplyOpen(true)}>
              <Plus className="size-4" /> Apply Visit
            </Button>
          </>
        }
      >
        <QueryState isLoading={query.isLoading} error={query.error} isEmpty={rows.length === 0} emptyMessage="No visit applications">
          <Table>
            <THead>
              <tr>
                <Th>No.</Th>
                <Th>Employee</Th>
                <Th>Dates</Th>
                <Th>Days</Th>
                <Th>{"Client /\nPlace"}</Th>
                <Th>Purpose</Th>
                <Th>Status</Th>
                {status === "PENDING" && <Th className="text-right">Decision</Th>}
              </tr>
            </THead>
            <TBody>
              {rows.map((v) => (
                <Tr key={v.id}>
                  <Td className="whitespace-nowrap font-medium text-ink">{visitSerial(v.serialNo)}</Td>
                  <Td>
                    <EmployeeCell employee={v.employee} />
                  </Td>
                  <Td className="whitespace-nowrap">{dateSpan(v.fromDate, v.toDate)}</Td>
                  <Td>{v.dayCount}</Td>
                  <Td>{v.clientName}</Td>
                  <Td className="max-w-64">
                    <p className="line-clamp-2">{v.purpose}</p>
                    {v.actionRemarks && <p className="text-xs text-ink-faint">Remarks: {v.actionRemarks}</p>}
                  </Td>
                  <Td>
                    <RequestStatusPill status={v.status} />
                    <span className="block text-xs text-ink-faint">{formatShortDate(v.createdAt)}</span>
                  </Td>
                  {status === "PENDING" && (
                    <Td>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" aria-label="Approve" onClick={() => setTarget({ item: v, decision: "APPROVED" })}>
                          <Check className="size-4 text-success-strong" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Reject" onClick={() => setTarget({ item: v, decision: "REJECTED" })}>
                          <X className="size-4 text-danger" />
                        </Button>
                      </div>
                    </Td>
                  )}
                </Tr>
              ))}
            </TBody>
          </Table>
        </QueryState>
        <Pagination meta={query.data?.meta} onPageChange={setPage} noun="applications" />
      </SectionCard>

      <ApplyVisitDialog open={applyOpen} onClose={() => setApplyOpen(false)} />
      <DecisionDialog
        decision={target?.decision ?? null}
        isPending={decide.isPending}
        error={decide.error}
        onClose={() => {
          decide.reset();
          setTarget(null);
        }}
        onConfirm={(remarks) =>
          target &&
          decide.mutate(
            { id: target.item.id, status: target.decision, remarks: remarks || undefined },
            { onSuccess: () => setTarget(null) },
          )
        }
        summary={
          target && (
            <>
              <strong>{employeeName(target.item.employee)}</strong> — {visitSerial(target.item.serialNo)} at {target.item.clientName},{" "}
              {dateSpan(target.item.fromDate, target.item.toDate)} ({days(target.item.dayCount)}): “{target.item.purpose}”
            </>
          )
        }
      />
    </>
  );
}
