"use client";

import { Eye, Pencil, Plus, RefreshCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button, Pagination, QueryState, SectionCard, Select, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { useBranches, useDepartments } from "@/features/organization";
import { formatLongDate, formatMinutes, formatShortDate, formatTime } from "@/lib/utils";
import { useDailyAttendance, useDeleteDailyAttendance } from "../../api/records";
import { FLAG_OPTIONS } from "../../constants";
import { useDateRange } from "@/hooks/use-date-range";
import type { AttendanceFlag, DailyAttendance } from "../../types";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { EmployeeCell, employeeName } from "@/components/shared/employee-cell";
import { FlagPill } from "../shared/flag-pill";
import { AttendanceDetailDialog, EditTimesDialog, ManualEntryDialog, ProcessDialog } from "./daily-attendance-dialogs";

const PAGE_SIZE = 20;

export function DailyAttendancePage() {
  const [range, setRange] = useDateRange();
  const [flag, setFlag] = useState<AttendanceFlag | "">("");
  const [branchId, setBranchId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [page, setPage] = useState(1);

  const [entryOpen, setEntryOpen] = useState(false);
  const [processOpen, setProcessOpen] = useState(false);
  const [viewing, setViewing] = useState<string | null>(null);
  const [editing, setEditing] = useState<DailyAttendance | null>(null);
  const [deleting, setDeleting] = useState<DailyAttendance | null>(null);

  const branches = useBranches();
  const departments = useDepartments();
  const remove = useDeleteDailyAttendance();
  const query = useDailyAttendance({
    ...range,
    flag: flag || undefined,
    branchId: branchId || undefined,
    departmentId: departmentId || undefined,
    page,
    limit: PAGE_SIZE,
  });
  const rows = query.data?.data ?? [];

  /** Wraps a filter setter so changing it returns to page 1. */
  const resetting =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setPage(1);
    };

  return (
    <>
      <SectionCard
        title="Daily Attendance"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setProcessOpen(true)}>
              <RefreshCcw className="size-4" /> Recalculate
            </Button>
            <Button size="sm" onClick={() => setEntryOpen(true)}>
              <Plus className="size-4" /> Manual Entry
            </Button>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          <DateRangeFilter value={range} onChange={resetting(setRange)} />
          <Select value={flag} onChange={(e) => resetting(setFlag)(e.target.value as AttendanceFlag | "")} options={FLAG_OPTIONS} placeholder="All Status" />
          <Select value={branchId} onChange={(e) => resetting(setBranchId)(e.target.value)} options={branches.data?.options ?? []} placeholder="All Branches" />
          <Select
            value={departmentId}
            onChange={(e) => resetting(setDepartmentId)(e.target.value)}
            options={departments.data?.options ?? []}
            placeholder="All Departments"
          />
        </div>

        <QueryState isLoading={query.isLoading} error={query.error} isEmpty={rows.length === 0}>
          <div className={query.isPlaceholderData ? "opacity-60" : undefined}>
            <Table>
              <THead>
                <tr>
                  <Th>Employee</Th>
                  <Th>Date</Th>
                  <Th>{"In\nTime"}</Th>
                  <Th>{"Out\nTime"}</Th>
                  <Th>{"Working\nHours"}</Th>
                  <Th>Late</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </THead>
              <TBody>
                {rows.map((r) => (
                  <Tr key={r.id}>
                    <Td>
                      <EmployeeCell employee={r.employee} />
                    </Td>
                    <Td className="whitespace-nowrap">{formatShortDate(r.attendanceDate)}</Td>
                    <Td>{formatTime(r.inTime)}</Td>
                    <Td>
                      {formatTime(r.outTime)}
                      {r.isMissedOut && <span className="ml-1 text-xs text-danger">missed</span>}
                      {r.isEarlyOut && <span className="ml-1 text-xs text-warning-strong">early</span>}
                    </Td>
                    <Td>{formatMinutes(r.workingMinutes)}</Td>
                    <Td>{r.lateMinutes ? `${r.lateMinutes}m` : "—"}</Td>
                    <Td>
                      <FlagPill flag={r.flag} />
                      {r.isManuallyEdited && <span className="ml-1 text-xs text-ink-faint">edited</span>}
                    </Td>
                    <Td>
                      <div className="flex justify-end">
                        <Button variant="ghost" size="icon" aria-label="View" onClick={() => setViewing(r.id)}>
                          <Eye className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => setEditing(r)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setDeleting(r)}>
                          <Trash2 className="size-4 text-danger" />
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        </QueryState>
        <Pagination meta={query.data?.meta} onPageChange={setPage} />
      </SectionCard>

      <ManualEntryDialog open={entryOpen} onClose={() => setEntryOpen(false)} />
      <ProcessDialog open={processOpen} onClose={() => setProcessOpen(false)} />
      <AttendanceDetailDialog id={viewing} onClose={() => setViewing(null)} />
      <EditTimesDialog record={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete attendance record"
        requireReason
        isPending={remove.isPending}
        error={remove.error}
        onClose={() => {
          remove.reset();
          setDeleting(null);
        }}
        onConfirm={(reason) =>
          deleting && remove.mutate({ id: deleting.id, reason }, { onSuccess: () => setDeleting(null) })
        }
      >
        {deleting && (
          <p>
            Delete <strong>{employeeName(deleting.employee)}</strong>&apos;s record for {formatLongDate(deleting.attendanceDate)}?
          </p>
        )}
      </ConfirmDialog>
    </>
  );
}
