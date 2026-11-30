"use client";

import { useState } from "react";
import { Badge, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { ReportFrame, StatRow } from "@/components/shared/report-frame";
import { clean, currentMonth, monthRange, MonthFilter, ScopeFilters, useFilterLabels, type ScopeFilter } from "@/components/shared/report-filters";
import { useDateRange } from "@/hooks/use-date-range";
import type { ReportDocument } from "@/lib/report-export";
import { cn, formatMinutes } from "@/lib/utils";
import { useSummaryReport } from "../../api/reports";
import { FLAG_META } from "../../constants";
import type { AttendanceFlag, SummaryReportRow } from "../../types";
import { EMPLOYEE_COLUMNS, employeeCells } from "./export-helpers";

const ATTENDANCE_PCT_NOTE =
  "Attendance % = (present + visit days) ÷ (working days − leave days). Weekends and holidays are not counted.";

const pct = (v: number | null) => (v === null ? "—" : `${v}%`);
const leaveOf = (r: SummaryReportRow) => (r.flagCounts.L ?? 0) + (r.flagCounts.LFH ?? 0) + (r.flagCounts.LSH ?? 0) + (r.flagCounts.HL ?? 0);

/** Monthly Attendance Summary: flag counts and hours per employee for a month. */
export function MonthlySummaryReport() {
  const [month, setMonth] = useState(currentMonth);
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useSummaryReport(clean({ ...monthRange(month), ...scope }));
  const rows = q.data?.data ?? [];
  const cols: AttendanceFlag[] = ["P", "D", "E", "A", "V", "H", "W"];

  const labels = useFilterLabels(scope, { month });

  const exportDoc = (): ReportDocument => {
    const sum = (fn: (r: SummaryReportRow) => number) => rows.reduce((s, r) => s + fn(r), 0);
    return {
      title: "Monthly Attendance Summary",
      fileName: `monthly-attendance-summary-${month}`,
      filters: labels(),
      summary: [{ label: "Employees", value: rows.length }],
      columns: [
        ...EMPLOYEE_COLUMNS,
        ...cols.map((f) => ({ header: f === "P" ? "Present" : FLAG_META[f].label, format: "number" as const, width: 9 })),
        { header: "Leave", format: "number", width: 7 },
        { header: "Late (total)", format: "duration", width: 10 },
        { header: "Early Outs", format: "number", width: 8 },
        { header: "Missed Outs", format: "number", width: 8 },
        { header: "Worked", format: "duration", width: 10 },
        { header: "OT", format: "duration", width: 9 },
        { header: "Attendance %", format: "percent", width: 11 },
      ],
      rows: rows.map((r) => [
        ...employeeCells(r.employee),
        ...cols.map((f) => r.flagCounts[f] ?? 0),
        leaveOf(r),
        r.lateMinutes,
        r.earlyOutDays,
        r.missedOutDays,
        r.workingMinutes,
        r.overtimeMinutes,
        r.attendancePercent,
      ]),
      totals: [
        { value: "Total", bold: true },
        "",
        "",
        ...cols.map((f) => sum((r) => r.flagCounts[f] ?? 0)),
        sum(leaveOf),
        sum((r) => r.lateMinutes),
        sum((r) => r.earlyOutDays),
        sum((r) => r.missedOutDays),
        sum((r) => r.workingMinutes),
        sum((r) => r.overtimeMinutes),
        "",
      ],
      footnote: ATTENDANCE_PCT_NOTE,
    };
  };

  return (
    <ReportFrame
      title="Monthly Attendance Summary"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      exportDoc={exportDoc}
      filters={
        <>
          <MonthFilter value={month} onChange={setMonth} />
          <ScopeFilters value={scope} onChange={setScope} />
        </>
      }
    >
      <Table>
        <THead>
          <tr>
            <Th>Employee</Th>
            {cols.map((f) => (
              <Th key={f} title={FLAG_META[f].label}>
                {f}
              </Th>
            ))}
            <Th>Leave</Th>
            <Th>{"Late\n(total)"}</Th>
            <Th>{"Early\nOuts"}</Th>
            <Th>{"Missed\nOuts"}</Th>
            <Th>Worked</Th>
            <Th>OT</Th>
            <Th>{"Attend.\n%"}</Th>
          </tr>
        </THead>
        <TBody>
          {rows.map((r) => (
            <Tr key={r.employee.id}>
              <Td>
                <EmployeeCell employee={r.employee} />
              </Td>
              {cols.map((f) => (
                <Td key={f}>{r.flagCounts[f] ?? 0}</Td>
              ))}
              <Td>{leaveOf(r)}</Td>
              <Td>{formatMinutes(r.lateMinutes)}</Td>
              <Td>{r.earlyOutDays}</Td>
              <Td>{r.missedOutDays}</Td>
              <Td>{formatMinutes(r.workingMinutes)}</Td>
              <Td>{formatMinutes(r.overtimeMinutes)}</Td>
              <Td>
                <Badge>{pct(r.attendancePercent)}</Badge>
              </Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}

/** Employee Attendance Analysis: punctuality and hours over any range. */
export function AttendanceAnalysisReport() {
  const [range, setRange] = useDateRange();
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useSummaryReport(clean({ ...range, ...scope }));
  const rows = q.data?.data ?? [];

  const avg = (fn: (r: SummaryReportRow) => number | null) => {
    const vals = rows.map(fn).filter((v): v is number => v !== null);
    return vals.length ? Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10 : null;
  };

  const labels = useFilterLabels(scope, range);
  const stats = [
    { label: "Employees", value: rows.length },
    { label: "Avg attendance", value: pct(avg((r) => r.attendancePercent)) },
    { label: "Late days (total)", value: rows.reduce((s, r) => s + r.lateDays, 0) },
    { label: "Avg late per late day", value: `${avg((r) => (r.lateDays ? r.avgLateMinutes : null)) ?? 0}m` },
  ];

  const exportDoc = (): ReportDocument => ({
    title: "Employee Attendance Analysis",
    fileName: `attendance-analysis-${range.fromDate}-to-${range.toDate}`,
    filters: labels(),
    summary: stats,
    columns: [
      ...EMPLOYEE_COLUMNS,
      { header: "Working Days", format: "number", width: 9 },
      { header: "Present", format: "number", width: 8 },
      { header: "Late Days", format: "number", width: 8 },
      { header: "Avg Late (min)", format: "number", width: 9 },
      { header: "Avg In Time", align: "center", width: 9 },
      { header: "Avg Worked", format: "duration", width: 9 },
      { header: "Early Outs", format: "number", width: 8 },
      { header: "Missed Outs", format: "number", width: 8 },
      { header: "Leave Days", format: "number", width: 8 },
      { header: "Attendance %", format: "percent", width: 11 },
    ],
    rows: rows.map((r) => [
      ...employeeCells(r.employee),
      r.workingDays,
      r.presentDays,
      r.lateDays,
      r.avgLateMinutes || null,
      r.avgInTime ?? "",
      r.avgWorkingMinutes || null,
      r.earlyOutDays,
      r.missedOutDays,
      r.leaveDays,
      r.attendancePercent,
    ]),
    footnote: `${ATTENDANCE_PCT_NOTE} Avg in time is approximate: on-time days count as the policy in-time.`,
  });

  return (
    <ReportFrame
      title="Employee Attendance Analysis"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      exportDoc={exportDoc}
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
        </>
      }
      summary={<StatRow items={stats} />}
    >
      <Table>
        <THead>
          <tr>
            <Th>Employee</Th>
            <Th>{"Working\nDays"}</Th>
            <Th>Present</Th>
            <Th>{"Late\nDays"}</Th>
            <Th>{"Avg\nLate"}</Th>
            <Th>{"Avg In\nTime"}</Th>
            <Th>{"Avg\nWorked"}</Th>
            <Th>{"Early\nOuts"}</Th>
            <Th>{"Missed\nOuts"}</Th>
            <Th>Leave</Th>
            <Th>{"Attend.\n%"}</Th>
          </tr>
        </THead>
        <TBody>
          {rows.map((r) => (
            <Tr key={r.employee.id}>
              <Td>
                <EmployeeCell employee={r.employee} />
              </Td>
              <Td>{r.workingDays}</Td>
              <Td>{r.presentDays}</Td>
              <Td>{r.lateDays}</Td>
              <Td>{r.avgLateMinutes ? `${r.avgLateMinutes}m` : "—"}</Td>
              <Td>{r.avgInTime ?? "—"}</Td>
              <Td>{formatMinutes(r.avgWorkingMinutes)}</Td>
              <Td>{r.earlyOutDays}</Td>
              <Td>{r.missedOutDays}</Td>
              <Td>{r.leaveDays}</Td>
              <Td>
                <Badge>{pct(r.attendancePercent)}</Badge>
              </Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}

/** Attendance Percentage Rank: employees ordered by attendance %, then fewest late days. */
export function PercentageRankReport() {
  const [range, setRange] = useDateRange();
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useSummaryReport(clean({ ...range, ...scope }));
  const rows = [...(q.data?.data ?? [])].sort(
    (a, b) => (b.attendancePercent ?? -1) - (a.attendancePercent ?? -1) || a.lateDays - b.lateDays || a.lateMinutes - b.lateMinutes,
  );

  // equal % and late days share a rank (1, 2, 2, 4 …)
  const ranks = rows.map((r, i) => {
    let j = i;
    while (j > 0 && rows[j - 1]!.attendancePercent === r.attendancePercent && rows[j - 1]!.lateDays === r.lateDays) j--;
    return j + 1;
  });

  const labels = useFilterLabels(scope, range);

  const exportDoc = (): ReportDocument => ({
    title: "Attendance Percentage Rank",
    fileName: `attendance-rank-${range.fromDate}-to-${range.toDate}`,
    filters: labels(),
    summary: [{ label: "Employees ranked", value: rows.length }],
    columns: [
      { header: "Rank", format: "number", align: "center", width: 6 },
      ...EMPLOYEE_COLUMNS,
      { header: "Attendance %", format: "percent", width: 11 },
      { header: "Present", format: "number", width: 8 },
      { header: "Expected Days", format: "number", width: 9 },
      { header: "Late Days", format: "number", width: 8 },
      { header: "Absent", format: "number", width: 8 },
    ],
    rows: rows.map((r, i) => [
      // top three highlighted, as on screen
      ranks[i]! <= 3 ? { value: ranks[i], fill: "#3866FF" } : ranks[i],
      ...employeeCells(r.employee),
      r.attendancePercent,
      r.presentDays,
      r.workingDays - r.leaveDays,
      r.lateDays,
      r.flagCounts.A ?? 0,
    ]),
    footnote: `${ATTENDANCE_PCT_NOTE} Ties share a rank.`,
  });

  return (
    <ReportFrame
      title="Attendance Percentage Rank"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      exportDoc={exportDoc}
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} />
        </>
      }
      summary={
        <p className="text-xs text-ink-muted">
          Attendance % = (present + visit days) ÷ (working days − leave days). Weekends and holidays aren&apos;t counted.
        </p>
      }
    >
      <Table>
        <THead>
          <tr>
            <Th className="w-16">Rank</Th>
            <Th>Employee</Th>
            <Th>{"Attend.\n%"}</Th>
            <Th>Present</Th>
            <Th>{"Expected\nDays"}</Th>
            <Th>{"Late\nDays"}</Th>
            <Th>Absent</Th>
          </tr>
        </THead>
        <TBody>
          {rows.map((r, i) => (
            <Tr key={r.employee.id}>
              <Td>
                <span
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                    ranks[i]! <= 3 ? "bg-primary text-white" : "bg-page-bg text-ink-body",
                  )}
                >
                  {ranks[i]}
                </span>
              </Td>
              <Td>
                <EmployeeCell employee={r.employee} />
              </Td>
              <Td>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-page-bg">
                    <div className="h-full bg-success" style={{ width: `${Math.min(r.attendancePercent ?? 0, 100)}%` }} />
                  </div>
                  <span className="font-medium text-ink">{pct(r.attendancePercent)}</span>
                </div>
              </Td>
              <Td>{r.presentDays}</Td>
              <Td>{r.workingDays - r.leaveDays}</Td>
              <Td>{r.lateDays}</Td>
              <Td>{r.flagCounts.A ?? 0}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}
