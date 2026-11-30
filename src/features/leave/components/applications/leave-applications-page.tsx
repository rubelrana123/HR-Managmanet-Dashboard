"use client";

import { Check, Plus, X } from "lucide-react";
import { useState } from "react";
import { Button, Pagination, QueryState, SectionCard, Select, Table, TBody, Tabs, Td, Th, THead, Tr } from "@/components/ui";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { DecisionDialog, type Decision } from "@/components/shared/decision-dialog";
import { EmployeeCell, employeeName } from "@/components/shared/employee-cell";
import { RequestStatusPill } from "@/components/shared/request-status-pill";
import { formatShortDate } from "@/lib/utils";
import { useDecideLeave, useLeaveApplications } from "../../api/applications";
import { useLeaveTypes } from "../../api/setup";
import type { LeaveApplication, RequestStatus } from "../../types";
import { DAY_TYPE_LABEL, dateSpan, days } from "../../utils";
import { ApplyLeaveDialog } from "./apply-leave-dialog";

const STATUS_TABS: { label: string; value: RequestStatus }[] = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const yearRange = () => {
  const y = new Date().getFullYear();
  return { fromDate: `${y}-01-01`, toDate: `${y}-12-31` };
};

export function LeaveApplicationsPage() {
  const [status, setStatus] = useState<RequestStatus>("PENDING");
  const [range, setRange] = useState(yearRange);
  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [page, setPage] = useState(1);
  const [applyOpen, setApplyOpen] = useState(false);
  const [target, setTarget] = useState<{ item: LeaveApplication; decision: Decision } | null>(null);

  const types = useLeaveTypes();
  const decide = useDecideLeave();
  const query = useLeaveApplications({ status, ...range, leaveTypeId: leaveTypeId || undefined, page, limit: 20 });
  const rows = query.data?.data ?? [];

  const resetPage =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setPage(1);
    };

  return (
    <>
      <SectionCard
        title="Leave Application"
        actions={
          <Button size="sm" onClick={() => setApplyOpen(true)}>
            <Plus className="size-4" /> Apply Leave
          </Button>
        }
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          <Tabs value={status} onChange={resetPage(setStatus)} options={STATUS_TABS} />
          <DateRangeFilter value={range} onChange={resetPage(setRange)} />
          <Select
            value={leaveTypeId}
            onChange={(e) => resetPage(setLeaveTypeId)(e.target.value)}
            options={(types.data ?? []).map((t) => ({ label: `${t.name} (${t.code})`, value: t.id }))}
            placeholder="All Leave Types"
          />
        </div>

        <QueryState isLoading={query.isLoading} error={query.error} isEmpty={rows.length === 0} emptyMessage="No applications">
          <div className={query.isPlaceholderData ? "opacity-60" : undefined}>
            <Table>
              <THead>
                <tr>
                  <Th>Employee</Th>
                  <Th>{"Leave\nType"}</Th>
                  <Th>Dates</Th>
                  <Th>Days</Th>
                  <Th>Reason</Th>
                  <Th>Applied</Th>
                  <Th>Status</Th>
                  {status === "PENDING" && <Th className="text-right">Decision</Th>}
                </tr>
              </THead>
              <TBody>
                {rows.map((l) => (
                  <Tr key={l.id}>
                    <Td>
                      <EmployeeCell employee={l.employee} />
                    </Td>
                    <Td>
                      <span className="font-medium text-ink">{l.leaveType.code}</span>
                      <span className="block text-xs">{l.leaveType.name}</span>
                    </Td>
                    <Td className="whitespace-nowrap">
                      {dateSpan(l.fromDate, l.toDate)}
                      {l.dayType !== "FULL" && <span className="block text-xs">{DAY_TYPE_LABEL[l.dayType]}</span>}
                    </Td>
                    <Td>{l.dayCount}</Td>
                    <Td className="max-w-64">
                      <p className="line-clamp-2">{l.reason}</p>
                      {l.actionRemarks && <p className="text-xs text-ink-faint">Remarks: {l.actionRemarks}</p>}
                    </Td>
                    <Td className="whitespace-nowrap">{formatShortDate(l.createdAt)}</Td>
                    <Td>
                      <RequestStatusPill status={l.status} />
                    </Td>
                    {status === "PENDING" && (
                      <Td>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" aria-label="Approve" onClick={() => setTarget({ item: l, decision: "APPROVED" })}>
                            <Check className="size-4 text-success-strong" />
                          </Button>
                          <Button variant="ghost" size="icon" aria-label="Reject" onClick={() => setTarget({ item: l, decision: "REJECTED" })}>
                            <X className="size-4 text-danger" />
                          </Button>
                        </div>
                      </Td>
                    )}
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        </QueryState>
        <Pagination meta={query.data?.meta} onPageChange={setPage} noun="applications" />
      </SectionCard>

      <ApplyLeaveDialog open={applyOpen} onClose={() => setApplyOpen(false)} />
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
              <strong>{employeeName(target.item.employee)}</strong> — {target.item.leaveType.name},{" "}
              {dateSpan(target.item.fromDate, target.item.toDate)} ({days(target.item.dayCount)}): “{target.item.reason}”
              {target.decision === "APPROVED" && (
                <span className="mt-1 block text-xs text-ink-muted">
                  Balance and overlaps are checked again; past days are re-flagged as leave.
                </span>
              )}
            </>
          )
        }
      />
    </>
  );
}
