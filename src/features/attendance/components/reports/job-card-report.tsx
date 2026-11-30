"use client";

import { useState } from "react";
import { EmptyState, SectionCard } from "@/components/ui";
import { employeeName } from "@/components/shared/employee-cell";
import { ReportFrame, StatRow } from "@/components/shared/report-frame";
import { currentMonth, monthRange, MonthFilter, ScopeFilters, useFilterLabels, type ScopeFilter } from "@/components/shared/report-filters";
import { formatMinutes } from "@/lib/utils";
import { useDailyReport } from "../../api/reports";
import { DailyTable, dailyDoc } from "./daily-reports";

/** Employee Job Card: one employee, one month, every day with totals. */
export function JobCardReport() {
  const [month, setMonth] = useState(currentMonth);
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useDailyReport({ ...monthRange(month), employeeId: scope.employeeId }, !!scope.employeeId);
  const labels = useFilterLabels(scope, { month });
  const rows = q.data?.data ?? [];
  const emp = rows[0]?.employee;

  const sum = (fn: (r: (typeof rows)[number]) => number) => rows.reduce((s, r) => s + fn(r), 0);
  const count = (...flags: string[]) => rows.filter((r) => flags.includes(r.flag)).length;

  const stats = [
    { label: "Present", value: count("P", "D", "E") },
    { label: "Late", value: count("D", "E") },
    { label: "Absent", value: count("A") },
    { label: "Leave", value: count("L", "LFH", "LSH", "HL") },
    { label: "Visit", value: count("V") },
    { label: "Holiday / Weekend", value: count("H", "W") },
    { label: "Worked", value: formatMinutes(sum((r) => r.workingMinutes)) },
    { label: "Late (total)", value: formatMinutes(sum((r) => r.lateMinutes)) },
    { label: "OT", value: formatMinutes(sum((r) => r.overtimeMinutes)) },
  ];

  const filters = (
    <>
      <ScopeFilters value={scope} onChange={setScope} withEmployee employeeRequired />
      <MonthFilter value={month} onChange={setMonth} />
    </>
  );

  if (!scope.employeeId) {
    return (
      <SectionCard title="Employee Job Card">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">{filters}</div>
        <EmptyState message="Select an employee" />
      </SectionCard>
    );
  }

  return (
    <ReportFrame
      title="Employee Job Card"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      emptyMessage="No attendance records for this month — run Recalculate on Daily Attendance if it should have some"
      exportDoc={() =>
        dailyDoc({
          title: "Employee Job Card",
          fileName: `job-card-${emp?.employeeCode ?? "employee"}-${month}`,
          rows,
          // a job card is about one person: name the employee in full in the header
          filters: labels(
            emp
              ? [
                  { label: "Designation", value: emp.designation?.name ?? "—" },
                  { label: "Branch", value: emp.branch?.name ?? "—" },
                ]
              : [],
          ).filter((f) => f.label !== "Branch" || f.value !== "All"),
          summary: stats,
          employee: false,
          policy: true,
        })
      }
      filters={filters}
      summary={
        <div className="space-y-3">
          {emp && (
            <p className="text-sm text-ink-body">
              <strong className="text-ink">{employeeName(emp)}</strong> · {emp.employeeCode}
              {emp.designation && ` · ${emp.designation.name}`}
              {emp.department && ` · ${emp.department.name}`}
              {emp.branch && ` · ${emp.branch.name}`}
            </p>
          )}
          <StatRow items={stats} />
        </div>
      }
    >
      <DailyTable rows={rows} showEmployee={false} showPolicy />
    </ReportFrame>
  );
}
