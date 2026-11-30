"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { Button, Pagination, QueryState, SectionCard, Table, TBody, Tabs, Td, Th, THead, Tr } from "@/components/ui";
import { formatShortDate } from "@/lib/utils";
import { useDecideReconciliation, useReconciliations } from "../../api/requests";
import { useDateRange } from "@/hooks/use-date-range";
import type { Reconciliation, RequestStatus } from "../../types";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { DecisionDialog, type Decision } from "@/components/shared/decision-dialog";
import { EmployeeCell, employeeName } from "@/components/shared/employee-cell";
import { RequestStatusPill } from "@/components/shared/request-status-pill";

const STATUS_TABS: { label: string; value: RequestStatus }[] = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Cancelled", value: "CANCELLED" },
];

/** Employees' in/out-time correction requests. Approving creates manual punches and recalculates the day. */
export function ReconciliationsPage() {
  const [status, setStatus] = useState<RequestStatus>("PENDING");
  const [range, setRange] = useDateRange();
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<{ item: Reconciliation; decision: Decision } | null>(null);

  const query = useReconciliations({ ...range, status, page, limit: 20 });
  const decide = useDecideReconciliation();
  const rows = query.data?.data ?? [];

  return (
    <>
      <SectionCard
        title="Attendance Reconciliation"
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
            <DateRangeFilter
              value={range}
              onChange={(r) => {
                setRange(r);
                setPage(1);
              }}
            />
          </>
        }
      >
        <QueryState isLoading={query.isLoading} error={query.error} isEmpty={rows.length === 0} emptyMessage="No requests">
          <Table>
            <THead>
              <tr>
                <Th>Employee</Th>
                <Th>{"Attendance\nDate"}</Th>
                <Th>{"Requested\nIn"}</Th>
                <Th>{"Requested\nOut"}</Th>
                <Th>Reason</Th>
                <Th>Submitted</Th>
                <Th>Status</Th>
                {status === "PENDING" && <Th className="text-right">Decision</Th>}
              </tr>
            </THead>
            <TBody>
              {rows.map((r) => (
                <Tr key={r.id}>
                  <Td>
                    <EmployeeCell employee={r.employee} />
                  </Td>
                  <Td className="whitespace-nowrap">{formatShortDate(r.attendanceDate)}</Td>
                  <Td>{r.requestedInTime ?? "—"}</Td>
                  <Td>{r.requestedOutTime ?? "—"}</Td>
                  <Td className="max-w-64">
                    <p className="line-clamp-2">{r.reason}</p>
                    {r.actionRemarks && <p className="text-xs text-ink-faint">Remarks: {r.actionRemarks}</p>}
                  </Td>
                  <Td className="whitespace-nowrap">{formatShortDate(r.createdAt)}</Td>
                  <Td>
                    <RequestStatusPill status={r.status} />
                  </Td>
                  {status === "PENDING" && (
                    <Td>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" aria-label="Approve" onClick={() => setTarget({ item: r, decision: "APPROVED" })}>
                          <Check className="size-4 text-success-strong" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Reject" onClick={() => setTarget({ item: r, decision: "REJECTED" })}>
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
        <Pagination meta={query.data?.meta} onPageChange={setPage} noun="requests" />
      </SectionCard>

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
              <strong>{employeeName(target.item.employee)}</strong> asks to set{" "}
              {[
                target.item.requestedInTime && `in time ${target.item.requestedInTime}`,
                target.item.requestedOutTime && `out time ${target.item.requestedOutTime}`,
              ]
                .filter(Boolean)
                .join(" and ")}{" "}
              on {formatShortDate(target.item.attendanceDate)}: “{target.item.reason}”
            </>
          )
        }
      />
    </>
  );
}
