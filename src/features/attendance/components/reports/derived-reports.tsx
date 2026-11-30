"use client";

import { useMemo, useState } from "react";
import { Badge, Input, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { EmployeeCell, employeeName } from "@/components/shared/employee-cell";
import { ReportFrame, StatRow } from "@/components/shared/report-frame";
import { clean, ScopeFilters, useFilterLabels, type ScopeFilter } from "@/components/shared/report-filters";
import { useDateRange } from "@/hooks/use-date-range";
import type { Cell, ReportDocument } from "@/lib/report-export";
import { cn, formatMinutes, formatShortDate, formatTime, toApiDate } from "@/lib/utils";
import { useDailyReport, usePolicyAssignment, usePunchReport } from "../../api/reports";
import { WEEKDAYS } from "../../constants";
import type { DailyReportRow, EmployeeBrief, Punch } from "../../types";
import { EMPLOYEE_COLUMNS, employeeCells, flagCell } from "./export-helpers";

// ── Overtime ──

/** Overtime: minutes worked beyond the policy day, per employee, with the days it happened. */
export function OvertimeReport() {
  const [range, setRange] = useDateRange();
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useDailyReport(clean({ ...range, ...scope }));

  const rows = useMemo(() => {
    const map = new Map<string, { employee: EmployeeBrief; days: DailyReportRow[]; minutes: number; offDayMinutes: number }>();
    for (const r of q.data?.data ?? []) {
      if (r.overtimeMinutes <= 0) continue;
      const e = map.get(r.employeeId) ?? { employee: r.employee, days: [], minutes: 0, offDayMinutes: 0 };
      e.days.push(r);
      e.minutes += r.overtimeMinutes;
      if (r.flag === "W" || r.flag === "H") e.offDayMinutes += r.overtimeMinutes;
      map.set(r.employeeId, e);
    }
    return [...map.values()].sort((a, b) => b.minutes - a.minutes);
  }, [q.data]);

  const total = rows.reduce((s, r) => s + r.minutes, 0);
  const offDay = rows.reduce((s, r) => s + r.offDayMinutes, 0);
  const labels = useFilterLabels(scope, range);

  const exportDoc = (): ReportDocument => ({
    title: "Overtime",
    fileName: `overtime-${range.fromDate}-to-${range.toDate}`,
    filters: labels(),
    summary: [
      { label: "Employees with OT", value: rows.length },
      { label: "Total OT", value: formatMinutes(total) },
      { label: "On weekends / holidays", value: formatMinutes(offDay) },
    ],
    columns: [
      ...EMPLOYEE_COLUMNS,
      { header: "Date", format: "date", width: 13 },
      { header: "Status", align: "center", width: 14 },
      { header: "Policy Hours", align: "center", width: 13 },
      { header: "In", align: "center", width: 8 },
      { header: "Out", align: "center", width: 8 },
      { header: "Worked", format: "duration", width: 9 },
      { header: "OT", format: "duration", width: 9 },
    ],
    rows: rows.flatMap((e) => [
      ...e.days.map((d): Cell[] => [
        ...employeeCells(e.employee),
        d.attendanceDate,
        flagCell(d.flag),
        d.policyInTime ? `${d.policyInTime} - ${d.policyOutTime}` : "",
        formatTime(d.inTime),
        formatTime(d.outTime),
        d.workingMinutes,
        d.overtimeMinutes,
      ]),
      // bold subtotal per employee
      [
        "",
        { value: `Subtotal · ${employeeName(e.employee)}`, bold: true },
        "",
        { value: `${e.days.length} days`, bold: true },
        "",
        "",
        "",
        "",
        { value: e.days.reduce((s, d) => s + d.workingMinutes, 0), bold: true },
        { value: e.minutes, bold: true },
      ],
    ]),
    totals: [{ value: "Total", bold: true }, `${rows.length} employees`, "", "", "", "", "", "", "", total],
    footnote:
      "OT is estimated as time worked past the policy day (every worked minute on a weekend or holiday). Minimums, monthly caps and pay ratios apply once OT policies are set up.",
  });

  return (
    <ReportFrame
      title="Overtime"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      emptyMessage="No overtime in this range"
      exportDoc={exportDoc}
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
        </>
      }
      summary={
        <div className="space-y-2">
          <StatRow
            items={[
              { label: "Employees with OT", value: rows.length },
              { label: "Total OT", value: formatMinutes(total) },
              { label: "On weekends / holidays", value: formatMinutes(rows.reduce((s, r) => s + r.offDayMinutes, 0)) },
            ]}
          />
          <p className="text-xs text-ink-muted">
            Estimated as time worked past the policy day (every minute on a weekend or holiday). Minimums, caps and pay ratios
            apply once OT policies are set up.
          </p>
        </div>
      }
    >
      <Table>
        <THead>
          <tr>
            <Th>Employee</Th>
            <Th>{"OT\nDays"}</Th>
            <Th>{"Total\nOT"}</Th>
            <Th>{"Weekend /\nHoliday"}</Th>
            <Th>Days</Th>
          </tr>
        </THead>
        <TBody>
          {rows.map((e) => (
            <Tr key={e.employee.id}>
              <Td>
                <EmployeeCell employee={e.employee} />
              </Td>
              <Td>{e.days.length}</Td>
              <Td className="font-medium text-ink">{formatMinutes(e.minutes)}</Td>
              <Td>{formatMinutes(e.offDayMinutes)}</Td>
              <Td className="max-w-96">
                <div className="flex flex-wrap gap-1">
                  {e.days.map((d) => (
                    <span key={d.id} className="rounded-pill bg-primary-tint px-2 py-0.5 text-xs text-primary">
                      {d.attendanceDate.slice(8, 10)}: {formatMinutes(d.overtimeMinutes)}
                    </span>
                  ))}
                </div>
              </Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}

// ── Continuous absent ──

const nextDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

/** Streaks of Absent days. Weekends and holidays inside a streak don't break it (but aren't counted). */
export function ContinuousAbsentReport() {
  const [range, setRange] = useDateRange();
  const [scope, setScope] = useState<ScopeFilter>({});
  const [minDays, setMinDays] = useState(3);
  const q = useDailyReport(clean({ ...range, ...scope }));

  const streaks = useMemo(() => {
    const out: { employee: EmployeeBrief; from: string; to: string; days: number }[] = [];
    const byEmp = new Map<string, DailyReportRow[]>();
    for (const r of q.data?.data ?? []) byEmp.set(r.employeeId, [...(byEmp.get(r.employeeId) ?? []), r]);

    for (const rows of byEmp.values()) {
      const employee = rows[0]!.employee;
      // current streak; days = 0 means no streak open
      let from = "";
      let to = "";
      let days = 0;
      let prevDate: string | null = null;
      const close = () => {
        if (days >= minDays) out.push({ employee, from, to, days });
        days = 0;
      };
      for (const r of rows) {
        const date = r.attendanceDate.slice(0, 10);
        if (prevDate !== null && date !== nextDay(prevDate)) close(); // a missing record breaks the streak
        prevDate = date;
        if (r.flag === "A") {
          if (days === 0) from = date;
          to = date;
          days += 1;
        } else if (r.flag !== "W" && r.flag !== "H") {
          close();
        }
      }
      close();
    }
    return out.sort((a, b) => b.days - a.days);
  }, [q.data, minDays]);

  const labels = useFilterLabels(scope, range);

  return (
    <ReportFrame
      title="Continuous Absent"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={streaks.length === 0}
      emptyMessage={`Nobody was absent ${minDays}+ days in a row`}
      exportDoc={() => ({
        title: "Continuous Absent",
        fileName: `continuous-absent-${range.fromDate}-to-${range.toDate}`,
        filters: labels([{ label: "Minimum streak", value: `${minDays} days` }]),
        summary: [
          { label: "Streaks", value: streaks.length },
          { label: "Employees", value: new Set(streaks.map((s) => s.employee.id)).size },
        ],
        columns: [
          ...EMPLOYEE_COLUMNS,
          { header: "From", format: "date", width: 13 },
          { header: "To", format: "date", width: 13 },
          { header: "Absent Days", format: "number", width: 10 },
        ],
        rows: streaks.map((s) => [...employeeCells(s.employee), s.from, s.to, { value: s.days, fill: "#F04438" }]),
        footnote: "Weekends and holidays inside a streak don't break it and aren't counted; a day with no record does break it.",
      })}
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} />
          <label className="flex items-center gap-2 text-sm text-ink-muted">
            At least
            <Input
              type="number"
              min={2}
              max={60}
              value={minDays}
              onChange={(e) => setMinDays(Math.max(2, Number(e.target.value) || 2))}
              className="h-9 w-16"
            />
            days
          </label>
        </>
      }
    >
      <Table>
        <THead>
          <tr>
            <Th>Employee</Th>
            <Th>From</Th>
            <Th>To</Th>
            <Th>{"Absent\nDays"}</Th>
          </tr>
        </THead>
        <TBody>
          {streaks.map((s) => (
            <Tr key={`${s.employee.id}-${s.from}`}>
              <Td>
                <EmployeeCell employee={s.employee} />
              </Td>
              <Td>{formatShortDate(s.from)}</Td>
              <Td>{formatShortDate(s.to)}</Td>
              <Td>
                <Badge tone="danger">{s.days}</Badge>
              </Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}

// ── Multiple check in / out ──

/** Every punch per employee per day (up to 31 days). */
export function MultipleCheckInOutReport() {
  const [range, setRange] = useState(() => {
    const t = new Date();
    return { fromDate: toApiDate(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 6)), toDate: toApiDate(t) };
  });
  const [scope, setScope] = useState<ScopeFilter>({});
  const [multipleOnly, setMultipleOnly] = useState(false);
  const q = usePunchReport(clean({ ...range, ...scope }));

  const groups = useMemo(() => {
    const map = new Map<string, { employee: EmployeeBrief; date: string; punches: (Punch & { employee: EmployeeBrief })[] }>();
    for (const p of q.data?.data ?? []) {
      const key = `${p.employee.id}|${p.attendanceDate.slice(0, 10)}`;
      const g = map.get(key) ?? { employee: p.employee, date: p.attendanceDate.slice(0, 10), punches: [] };
      g.punches.push(p);
      map.set(key, g);
    }
    const all = [...map.values()];
    return multipleOnly ? all.filter((g) => g.punches.filter((p) => p.punchType === "IN").length > 1) : all;
  }, [q.data, multipleOnly]);

  const labels = useFilterLabels(scope, range);
  const STATUS_FILL: Record<string, string | undefined> = { PENDING: "#FDB022", REJECTED: "#F04438", DISCARDED: "#98A2B3" };

  return (
    <ReportFrame
      title="Multiple Check In/Out"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={groups.length === 0}
      emptyMessage="No punches in this range"
      exportDoc={() => ({
        title: "Multiple Check In/Out",
        fileName: `punches-${range.fromDate}-to-${range.toDate}`,
        filters: labels(multipleOnly ? [{ label: "Showing", value: "Days with more than one check-in" }] : []),
        summary: [
          { label: "Employee-days", value: groups.length },
          { label: "Punches", value: groups.reduce((s, g) => s + g.punches.length, 0) },
        ],
        columns: [
          ...EMPLOYEE_COLUMNS,
          { header: "Date", format: "date", width: 13 },
          { header: "Time", align: "center", width: 8 },
          { header: "Type", align: "center", width: 7 },
          { header: "Source", align: "center", width: 9 },
          { header: "Status", align: "center", width: 11 },
          { header: "Location", width: 30 },
          { header: "Distance (m)", format: "number", width: 10 },
        ],
        rows: groups.flatMap((g) =>
          g.punches.map((p): Cell[] => [
            ...employeeCells(g.employee),
            g.date,
            formatTime(p.punchTime),
            p.punchType,
            p.source,
            STATUS_FILL[p.status] ? { value: p.status, fill: STATUS_FILL[p.status] } : p.status,
            p.hotspot?.name ?? p.address ?? "",
            p.distanceMeters != null ? Math.round(p.distanceMeters) : null,
          ]),
        ),
        footnote: "All punches, any source and status. Up to 31 days at a time.",
      })}
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
          <label className="flex items-center gap-2 text-sm text-ink-body">
            <input type="checkbox" className="size-4 accent-primary" checked={multipleOnly} onChange={(e) => setMultipleOnly(e.target.checked)} />
            Only days with more than one check-in
          </label>
        </>
      }
      summary={<p className="text-xs text-ink-muted">Up to 31 days at a time. Rejected and discarded punches are shown struck through.</p>}
    >
      <Table>
        <THead>
          <tr>
            <Th>Employee</Th>
            <Th>Date</Th>
            <Th>Punches</Th>
            <Th>Count</Th>
          </tr>
        </THead>
        <TBody>
          {groups.map((g) => (
            <Tr key={`${g.employee.id}-${g.date}`}>
              <Td>
                <EmployeeCell employee={g.employee} />
              </Td>
              <Td className="whitespace-nowrap">{formatShortDate(g.date)}</Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  {g.punches.map((p) => (
                    <span
                      key={p.id}
                      title={[p.source, p.status, p.hotspot?.name ?? p.address].filter(Boolean).join(" · ")}
                      className={cn(
                        "rounded-pill px-2 py-0.5 text-xs font-medium",
                        p.punchType === "IN" ? "bg-success/10 text-success-strong" : "bg-primary-tint text-primary",
                        (p.status === "REJECTED" || p.status === "DISCARDED") && "line-through opacity-60",
                        p.status === "PENDING" && "ring-1 ring-warning",
                      )}
                    >
                      {p.punchType} {formatTime(p.punchTime)}
                    </span>
                  ))}
                </div>
              </Td>
              <Td>{g.punches.length}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}

// ── Policy assignment ──

/** Attendance Policy Mapping report: which policy each employee is on for a date (resolved like the engine). */
export function PolicyAssignmentReport() {
  const [date, setDate] = useState(() => toApiDate(new Date()));
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = usePolicyAssignment(clean({ date, branchId: scope.branchId, departmentId: scope.departmentId }));
  const rows = q.data?.data ?? [];
  const unmapped = rows.filter((r) => !r.policy).length;
  const labels = useFilterLabels(scope, { date });

  return (
    <ReportFrame
      title="Attendance Policy Mapping"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      exportDoc={() => ({
        title: "Attendance Policy Mapping",
        fileName: `policy-mapping-${date}`,
        filters: labels(),
        summary: [
          { label: "Employees", value: rows.length },
          { label: "Without a policy", value: unmapped },
        ],
        columns: [
          ...EMPLOYEE_COLUMNS,
          { header: "Branch", width: 16 },
          { header: "Policy", width: 22 },
          { header: "In Time", align: "center", width: 9 },
          { header: "Working Hours", format: "number", width: 9 },
          { header: "Delay Buffer (min)", format: "number", width: 10 },
          { header: "Weekend", width: 14 },
        ],
        rows: rows.map((r) => [
          ...employeeCells(r.employee),
          r.employee.branch?.name ?? "",
          r.policy ? r.policy.name : { value: "No policy", fill: "#F04438" },
          r.policy?.today?.dayType === "WEEKEND" ? "Weekend" : (r.policy?.today?.inTime ?? ""),
          r.policy?.today?.workingHours ?? null,
          r.policy?.today?.delayBufferMinutes ?? null,
          r.policy?.weekendDays.map((d) => WEEKDAYS[d]?.slice(0, 3)).join(", ") ?? "",
        ]),
        footnote: "The policy that applies on this date: employee mapping beats department, department beats branch, branch beats company.",
      })}
      filters={
        <>
          <input
            type="date"
            aria-label="Date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="h-9 rounded-sm bg-primary-25 px-3 text-sm text-ink-body focus:outline-none"
          />
          <ScopeFilters value={scope} onChange={setScope} />
        </>
      }
      summary={
        <StatRow
          items={[
            { label: "Employees", value: rows.length },
            { label: "Without a policy", value: <span className={unmapped ? "text-danger" : undefined}>{unmapped}</span> },
          ]}
        />
      }
    >
      <Table>
        <THead>
          <tr>
            <Th>Employee</Th>
            <Th>Policy</Th>
            <Th>{"In\nTime"}</Th>
            <Th>Hours</Th>
            <Th>Buffer</Th>
            <Th>Weekend</Th>
          </tr>
        </THead>
        <TBody>
          {rows.map((r) => (
            <Tr key={r.employee.id}>
              <Td>
                <EmployeeCell employee={r.employee} />
              </Td>
              <Td>{r.policy ? <span className="font-medium text-ink">{r.policy.name}</span> : <span className="text-sm font-medium text-danger">No policy</span>}</Td>
              <Td>{r.policy?.today?.dayType === "WEEKEND" ? "Weekend" : (r.policy?.today?.inTime ?? "—")}</Td>
              <Td>{r.policy?.today?.workingHours ?? "—"}</Td>
              <Td>{r.policy?.today ? `${r.policy.today.delayBufferMinutes}m` : "—"}</Td>
              <Td>{r.policy?.weekendDays.map((d) => WEEKDAYS[d]?.slice(0, 3)).join(", ") || "—"}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}
