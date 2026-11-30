"use client";

import { useMemo, useState } from "react";
import { employeeName } from "@/components/shared/employee-cell";
import { ReportFrame } from "@/components/shared/report-frame";
import { clean, currentMonth, monthRange, MonthFilter, ScopeFilters, useFilterLabels, type ScopeFilter } from "@/components/shared/report-filters";
import type { ReportDocument } from "@/lib/report-export";
import { cn } from "@/lib/utils";
import { useDailyReport } from "../../api/reports";
import { FLAG_META } from "../../constants";
import type { AttendanceFlag, DailyReportRow, EmployeeBrief } from "../../types";
import { exportMonthlyAttendancePdf } from "./monthly-attendance-pdf";

const WEEKDAY = ["S", "M", "T", "W", "T", "F", "S"];

/** Month Wise Attendance: employees × days grid of flags, with per-employee totals. */
export function MonthWiseReport() {
  const [month, setMonth] = useState(currentMonth);
  const [scope, setScope] = useState<ScopeFilter>({});
  const range = monthRange(month);
  const q = useDailyReport(clean({ ...range, ...scope }));
  const labels = useFilterLabels(scope, { month });

  const days = useMemo(() => {
    const [y, m] = month.split("-").map(Number) as [number, number];
    return Array.from({ length: Number(range.toDate.slice(8)) }, (_, i) => {
      const d = new Date(y, m - 1, i + 1);
      return { key: `${month}-${String(i + 1).padStart(2, "0")}`, day: i + 1, weekday: WEEKDAY[d.getDay()] };
    });
  }, [month, range.toDate]);

  const grid = useMemo(() => {
    const map = new Map<string, { employee: EmployeeBrief; byDate: Map<string, DailyReportRow> }>();
    for (const r of q.data?.data ?? []) {
      const entry = map.get(r.employeeId) ?? { employee: r.employee, byDate: new Map() };
      entry.byDate.set(r.attendanceDate.slice(0, 10), r);
      map.set(r.employeeId, entry);
    }
    return [...map.values()];
  }, [q.data]);

  const totals = (byDate: Map<string, DailyReportRow>) => {
    const t: Partial<Record<AttendanceFlag, number>> = {};
    byDate.forEach((r) => (t[r.flag] = (t[r.flag] ?? 0) + 1));
    return t;
  };

  const shownTotals: AttendanceFlag[] = ["P", "D", "E", "A", "L", "V", "H", "W"];

  /** Leave variants (LFH / LSH / HL) are counted under L in the totals. */
  const totalFor = (t: Partial<Record<AttendanceFlag, number>>, f: AttendanceFlag) =>
    f === "L" ? (t.L ?? 0) + (t.LFH ?? 0) + (t.LSH ?? 0) + (t.HL ?? 0) : (t[f] ?? 0);

  const exportDoc = (): ReportDocument => ({
    title: "Month Wise Attendance",
    fileName: `month-wise-attendance-${month}`,
    orientation: "landscape",
    paper: "a3",
    filters: labels(),
    summary: shownTotals.map((f) => ({ label: `${f} = ${FLAG_META[f].label}`, value: grid.reduce((s, g) => s + totalFor(totals(g.byDate), f), 0) })),
    columns: [
      { header: "Code", width: 9 },
      { header: "Employee", width: 22 },
      ...days.map((d) => ({ header: `${d.day}\n${d.weekday}`, align: "center" as const, width: 4.5 })),
      ...shownTotals.map((f) => ({ header: f, format: "number" as const, align: "center" as const, width: 5 })),
    ],
    rows: grid.map(({ employee, byDate }) => {
      const t = totals(byDate);
      return [
        employee.employeeCode,
        employeeName(employee),
        ...days.map((d) => {
          const r = byDate.get(d.key);
          return r ? { value: r.flag, fill: FLAG_META[r.flag].hex } : "";
        }),
        ...shownTotals.map((f) => ({ value: totalFor(t, f), bold: true })),
      ];
    }),
  });

  return (
    <ReportFrame
      title="Month Wise Attendance"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={grid.length === 0}
      exportDoc={exportDoc}
      customPdf={(letterhead) =>
        exportMonthlyAttendancePdf({
          company: letterhead,
          ...range,
          // only filters that narrow the report (the month is in the title)
          filters: labels().filter((f) => f.label !== "Month" && f.value !== "All"),
          days,
          employees: grid,
          fileName: `monthly-attendance-${month}`,
        })
      }
      filters={
        <>
          <MonthFilter value={month} onChange={setMonth} />
          <ScopeFilters value={scope} onChange={setScope} />
        </>
      }
      summary={
        <div className="flex flex-wrap gap-3 text-xs text-ink-muted">
          {shownTotals.map((f) => (
            <span key={f} className="inline-flex items-center gap-1">
              <span className="inline-flex size-5 items-center justify-center rounded text-[10px] font-semibold text-ink-strong" style={{ background: FLAG_META[f].color }}>
                {f}
              </span>
              {FLAG_META[f].label}
            </span>
          ))}
        </div>
      }
    >
      <div className="scrollbar-thin overflow-auto">
        <table className="w-full border-collapse text-center text-xs">
          <thead className="sticky top-0 bg-table-head">
            <tr>
              <th className="sticky left-0 z-10 bg-table-head px-3 py-2 text-left font-semibold text-ink-strong">Employee</th>
              {days.map((d) => (
                <th key={d.key} className="min-w-7 px-0.5 py-1 font-semibold text-ink-strong">
                  {d.day}
                  <span className="block font-normal text-ink-muted">{d.weekday}</span>
                </th>
              ))}
              {shownTotals.map((f) => (
                <th key={f} className="min-w-8 border-l border-line px-1 py-2 font-semibold text-ink-strong">
                  {f}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.map(({ employee, byDate }) => {
              const t = totals(byDate);
              return (
                <tr key={employee.id} className="border-b border-line-soft">
                  <td className="sticky left-0 z-10 whitespace-nowrap bg-surface px-3 py-1.5 text-left">
                    <span className="font-medium text-ink">{employeeName(employee)}</span>
                    <span className="block text-ink-muted">{employee.employeeCode}</span>
                  </td>
                  {days.map((d) => {
                    const r = byDate.get(d.key);
                    return (
                      <td key={d.key} className="p-0.5">
                        {r && (
                          <span
                            title={`${FLAG_META[r.flag].label}${r.lateMinutes ? ` · ${r.lateMinutes}m late` : ""}`}
                            className={cn("inline-flex h-6 w-full min-w-6 items-center justify-center rounded text-[10px] font-semibold text-ink-strong")}
                            style={{ background: FLAG_META[r.flag].color }}
                          >
                            {r.flag}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  {shownTotals.map((f) => (
                    <td key={f} className="border-l border-line px-1 font-medium text-ink">
                      {totalFor(t, f)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </ReportFrame>
  );
}
