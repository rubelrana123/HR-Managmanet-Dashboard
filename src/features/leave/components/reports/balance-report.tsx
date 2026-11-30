"use client";

import { useMemo, useState } from "react";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { EMPLOYEE_COLUMNS, employeeCells } from "@/components/shared/export-columns";
import { ReportFrame } from "@/components/shared/report-frame";
import { clean, ScopeFilters, useFilterLabels, YearFilter, type ScopeFilter } from "@/components/shared/report-filters";
import type { Cell, ReportColumn, ReportDocument } from "@/lib/report-export";
import { cn } from "@/lib/utils";
import { useBalanceReport } from "../../api/reports";

/** Employee Leave Balance: every employee × leave type for a year (remaining / total). */
export function EmployeeLeaveBalanceReport() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useBalanceReport(clean({ year, ...scope }));
  const rows = useMemo(() => q.data?.data ?? [], [q.data]);

  // union of leave types across the rows (one company normally; super admin may see several)
  const types = useMemo(() => {
    const map = new Map<string, { id: string; code: string; name: string }>();
    rows.forEach((r) => r.balances.forEach((b) => map.set(b.leaveType.id, b.leaveType)));
    return [...map.values()].sort((a, b) => a.code.localeCompare(b.code));
  }, [rows]);

  const labels = useFilterLabels(scope, { year });

  /** Total / taken / pending / remaining per leave type; low remaining (≤ 20%) highlighted red. */
  const exportDoc = (): ReportDocument => ({
    title: "Employee Leave Balance",
    fileName: `leave-balance-${year}`,
    orientation: "landscape",
    filters: labels(),
    // employee count, then a legend of the leave type codes used in the column headers
    summary: [{ label: "Employees", value: rows.length }, ...types.map((t) => ({ label: t.code, value: t.name }))],
    columns: [
      ...EMPLOYEE_COLUMNS,
      ...types.flatMap((t): ReportColumn[] => [
        { header: `${t.code}\nTotal`, format: "number", width: 7 },
        { header: `${t.code}\nTaken`, format: "number", width: 7 },
        { header: `${t.code}\nPending`, format: "number", width: 8 },
        { header: `${t.code}\nLeft`, format: "number", width: 7 },
      ]),
    ],
    rows: rows.map((r) => [
      ...employeeCells(r.employee),
      ...types.flatMap((t): Cell[] => {
        const b = r.balances.find((x) => x.leaveType.id === t.id);
        if (!b) return ["", "", "", ""];
        const low = b.remaining !== null && b.total > 0 && b.remaining / b.total <= 0.2;
        return [
          b.total,
          b.taken,
          b.pending,
          b.remaining === null ? "Unpaid" : low ? { value: b.remaining, fill: "#F04438" } : { value: b.remaining, bold: true },
        ];
      }),
    ]),
    footnote: "Left = total (entitled + carried + adjusted) - taken - pending. Red: 20% or less left. Unpaid types have no limit.",
  });

  return (
    <ReportFrame
      title="Employee Leave Balance"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      exportDoc={exportDoc}
      filters={
        <>
          <YearFilter value={year} onChange={setYear} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
        </>
      }
      summary={<p className="text-xs text-ink-muted">Each cell: remaining / total (taken + pending in the tooltip). To change a balance use Leave Adjustment.</p>}
    >
      <div className="scrollbar-thin overflow-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 bg-table-head">
            <tr>
              <th className="px-5 py-2.5 text-xs font-semibold text-ink-strong">Employee</th>
              {types.map((t) => (
                <th key={t.id} title={t.name} className="px-3 py-2.5 text-center text-xs font-semibold text-ink-strong">
                  {t.code}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.employee.id} className="border-b-[1.5px] border-line-soft">
                <td className="px-5 py-1">
                  <EmployeeCell employee={r.employee} />
                </td>
                {types.map((t) => {
                  const b = r.balances.find((x) => x.leaveType.id === t.id);
                  if (!b) return <td key={t.id} />;
                  const low = b.remaining !== null && b.total > 0 && b.remaining / b.total <= 0.2;
                  return (
                    <td key={t.id} className="px-3 py-1 text-center" title={`Taken ${b.taken} · Pending ${b.pending}`}>
                      <span
                        className={cn(
                          "inline-block min-w-14 rounded-pill px-2 py-0.5 text-xs font-medium",
                          b.remaining === null ? "bg-page-bg text-ink-muted" : low ? "bg-danger/10 text-danger" : "bg-primary-tint text-primary",
                        )}
                      >
                        {b.remaining === null ? `${b.taken} used` : `${b.remaining} / ${b.total}`}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ReportFrame>
  );
}
