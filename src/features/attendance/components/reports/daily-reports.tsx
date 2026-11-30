"use client";

import { useMemo, useState } from "react";
import { EmptyState, SectionCard, Select, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { ReportFrame, StatRow } from "@/components/shared/report-frame";
import { clean, ScopeFilters, useFilterLabels, type ScopeFilter } from "@/components/shared/report-filters";
import { useDateRange } from "@/hooks/use-date-range";
import type { ReportDocument } from "@/lib/report-export";
import { formatMinutes, formatShortDate, formatTime } from "@/lib/utils";
import { useDailyReport } from "../../api/reports";
import { FLAG_META, FLAG_OPTIONS } from "../../constants";
import type { AttendanceFlag, DailyReportRow } from "../../types";
import { FlagPill } from "../shared/flag-pill";
import { dailyCells, dailyColumns, dailyTotals } from "./export-helpers";

/** Shared row layout for record-level reports. */
function DailyTable({ rows, showEmployee = true, showPolicy = false }: { rows: DailyReportRow[]; showEmployee?: boolean; showPolicy?: boolean }) {
  return (
    <Table>
      <THead>
        <tr>
          {showEmployee && <Th>Employee</Th>}
          <Th>Date</Th>
          <Th>{"In\nTime"}</Th>
          <Th>{"Out\nTime"}</Th>
          <Th>Worked</Th>
          <Th>Late</Th>
          <Th>{"Early\nOut"}</Th>
          <Th>OT</Th>
          <Th>Status</Th>
          {showPolicy && <Th>Policy</Th>}
          {showPolicy && <Th>Remarks</Th>}
        </tr>
      </THead>
      <TBody>
        {rows.map((r) => (
          <Tr key={r.id}>
            {showEmployee && (
              <Td>
                <EmployeeCell employee={r.employee} />
              </Td>
            )}
            <Td className="whitespace-nowrap">{formatShortDate(r.attendanceDate)}</Td>
            <Td>{formatTime(r.inTime)}</Td>
            <Td>
              {formatTime(r.outTime)}
              {r.isMissedOut && <span className="ml-1 text-xs text-danger">missed</span>}
            </Td>
            <Td>{formatMinutes(r.workingMinutes)}</Td>
            <Td>{r.lateMinutes ? `${r.lateMinutes}m` : "—"}</Td>
            <Td>{r.isEarlyOut ? `${r.earlyOutMinutes}m` : "—"}</Td>
            <Td>{formatMinutes(r.overtimeMinutes)}</Td>
            <Td>
              <FlagPill flag={r.flag} />
              {r.isManuallyEdited && <span className="ml-1 text-xs text-ink-faint">edited</span>}
            </Td>
            {showPolicy && <Td>{r.attendancePolicy?.name ?? "—"}</Td>}
            {showPolicy && <Td className="max-w-56 truncate">{r.remarks ?? "—"}</Td>}
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}

interface DailyDocOptions {
  title: string;
  fileName: string;
  rows: DailyReportRow[];
  filters: { label: string; value: string }[];
  summary?: ReportDocument["summary"];
  employee?: boolean;
  policy?: boolean;
  footnote?: string;
}

/** Export document for any list of daily records (with a totals row). */
function dailyDoc({ title, fileName, rows, filters, summary, employee = true, policy = false, footnote }: DailyDocOptions): ReportDocument {
  const opts = { employee, policy };
  return {
    title,
    fileName,
    filters,
    summary,
    columns: dailyColumns(opts),
    rows: rows.map((r) => dailyCells(r, opts)),
    totals: dailyTotals(rows, opts),
    footnote: footnote ?? "OT = time worked past the policy day (every worked minute on a weekend / holiday); an estimate until OT policies exist.",
  };
}

/** ATT report "Attendance": every daily record for the filters. */
export function AttendanceReport() {
  const [range, setRange] = useDateRange();
  const [scope, setScope] = useState<ScopeFilter>({});
  const [flag, setFlag] = useState<AttendanceFlag | "">("");
  const q = useDailyReport(clean({ ...range, ...scope, flag: flag || undefined }));
  const rows = useMemo(() => q.data?.data ?? [], [q.data]);

  const labels = useFilterLabels(scope, range);

  const counts = useMemo(() => {
    const c: Partial<Record<AttendanceFlag, number>> = {};
    rows.forEach((r) => (c[r.flag] = (c[r.flag] ?? 0) + 1));
    return c;
  }, [rows]);
  const countItems = [
    { label: "Records", value: rows.length },
    ...(["P", "D", "E", "A", "L", "V"] as AttendanceFlag[]).map((f) => ({ label: FLAG_META[f].label, value: counts[f] ?? 0 })),
  ];

  return (
    <ReportFrame
      title="Attendance Report"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      exportDoc={() =>
        dailyDoc({
          title: "Attendance Report",
          fileName: `attendance-${range.fromDate}-to-${range.toDate}`,
          rows,
          filters: labels(flag ? [{ label: "Status", value: FLAG_META[flag].label }] : []),
          summary: countItems,
        })
      }
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
          <Select value={flag} onChange={(e) => setFlag(e.target.value as AttendanceFlag | "")} options={FLAG_OPTIONS} placeholder="All Status" />
        </>
      }
      summary={<StatRow items={countItems} />}
    >
      <DailyTable rows={rows} />
    </ReportFrame>
  );
}

/** Days worked on a weekend or holiday. */
export function ExtraWorkDaysReport() {
  const [range, setRange] = useDateRange();
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useDailyReport(clean({ ...range, ...scope }));
  const labels = useFilterLabels(scope, range);
  const rows = (q.data?.data ?? []).filter((r) => (r.flag === "W" || r.flag === "H") && r.inTime);
  const totalMinutes = rows.reduce((s, r) => s + r.workingMinutes, 0);

  return (
    <ReportFrame
      title="Extra Work Days"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      emptyMessage="Nobody worked on a weekend or holiday in this range"
      exportDoc={() =>
        dailyDoc({
          title: "Extra Work Days",
          fileName: `extra-work-days-${range.fromDate}-to-${range.toDate}`,
          rows,
          filters: labels(),
          summary: [
            { label: "Extra days", value: rows.length },
            { label: "Employees", value: new Set(rows.map((r) => r.employeeId)).size },
            { label: "Hours worked", value: formatMinutes(totalMinutes) },
          ],
          footnote: "Days with a check-in on a weekend (W) or holiday (H).",
        })
      }
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
        </>
      }
      summary={
        <StatRow
          items={[
            { label: "Extra days", value: rows.length },
            { label: "Employees", value: new Set(rows.map((r) => r.employeeId)).size },
            { label: "Hours worked", value: formatMinutes(totalMinutes) },
          ]}
        />
      }
    >
      <DailyTable rows={rows} />
    </ReportFrame>
  );
}

/** One employee's record over a range, with policy, edits and remarks. */
export function AttendanceHistoryReport() {
  const [range, setRange] = useDateRange();
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useDailyReport(clean({ ...range, employeeId: scope.employeeId }), !!scope.employeeId);
  const rows = useMemo(() => q.data?.data ?? [], [q.data]);
  const labels = useFilterLabels(scope, range);

  if (!scope.employeeId) {
    return (
      <SectionCard title="Attendance History">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          <ScopeFilters value={scope} onChange={setScope} withEmployee employeeRequired />
        </div>
        <EmptyState message="Select an employee" />
      </SectionCard>
    );
  }

  const historyStats = [
    { label: "Days", value: rows.length },
    { label: "Manually edited", value: rows.filter((r) => r.isManuallyEdited).length },
    { label: "Missed out", value: rows.filter((r) => r.isMissedOut).length },
  ];

  return (
    <ReportFrame
      title="Attendance History"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      exportDoc={() =>
        dailyDoc({
          title: "Attendance History",
          fileName: `attendance-history-${rows[0]?.employee.employeeCode ?? "employee"}-${range.fromDate}-to-${range.toDate}`,
          rows,
          filters: labels(),
          summary: historyStats,
          employee: false,
          policy: true,
        })
      }
      filters={
        <>
          <ScopeFilters value={scope} onChange={setScope} withEmployee employeeRequired />
          <DateRangeFilter value={range} onChange={setRange} />
        </>
      }
      summary={<StatRow items={historyStats} />}
    >
      <DailyTable rows={rows} showEmployee={false} showPolicy />
    </ReportFrame>
  );
}

export { DailyTable, dailyDoc };
