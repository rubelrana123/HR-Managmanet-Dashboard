"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { ReportFrame, StatRow } from "@/components/shared/report-frame";
import { clean, ScopeFilters, useFilterLabels, YearFilter, type ScopeFilter } from "@/components/shared/report-filters";
import type { ReportColumn, ReportDocument } from "@/lib/report-export";
import { useLeaveReport } from "../../api/reports";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// categorical series colours from the design tokens
const SERIES = [
  "var(--color-primary)",
  "var(--color-accent-orange)",
  "var(--color-success)",
  "var(--color-visit)",
  "var(--color-info)",
  "var(--color-warning)",
  "var(--color-danger)",
  "var(--color-weekend)",
];

/**
 * Leave Analysis: approved leave days by month, leave type and department for a year.
 * A leave is counted in the month it starts (applications can't span years).
 */
export function LeaveAnalysisReport() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useLeaveReport(clean({ fromDate: `${year}-01-01`, toDate: `${year}-12-31`, ...scope, status: "APPROVED" as const }));
  const rows = useMemo(() => q.data?.data ?? [], [q.data]);

  const { types, byMonth, byDept, byType, total } = useMemo(() => {
    const typeMap = new Map<string, { id: string; code: string; name: string }>();
    const months = MONTHS.map((m) => ({ month: m } as Record<string, number | string>));
    const dept = new Map<string, { name: string; days: number; people: Set<string>; apps: number }>();
    const type = new Map<string, number>();
    let sum = 0;

    for (const l of rows) {
      typeMap.set(l.leaveType.id, l.leaveType);
      const m = months[Number(l.fromDate.slice(5, 7)) - 1]!;
      m[l.leaveType.code] = ((m[l.leaveType.code] as number) ?? 0) + l.dayCount;
      const dn = l.employee.department?.name ?? "No department";
      const d = dept.get(dn) ?? { name: dn, days: 0, people: new Set(), apps: 0 };
      d.days += l.dayCount;
      d.people.add(l.employeeId);
      d.apps += 1;
      dept.set(dn, d);
      type.set(l.leaveType.id, (type.get(l.leaveType.id) ?? 0) + l.dayCount);
      sum += l.dayCount;
    }

    return {
      types: [...typeMap.values()].sort((a, b) => a.code.localeCompare(b.code)),
      byMonth: months,
      byDept: [...dept.values()].sort((a, b) => b.days - a.days),
      byType: type,
      total: sum,
    };
  }, [rows]);

  const people = new Set(rows.map((r) => r.employeeId)).size;
  const labels = useFilterLabels(scope, { year });
  const stats = [
    { label: "Leave days", value: total },
    { label: "Applications", value: rows.length },
    { label: "Employees on leave", value: people },
    { label: "Avg days / employee", value: people ? Math.round((total / people) * 10) / 10 : 0 },
  ];

  /** Month × leave type table, then breakdowns by leave type and by department. */
  const exportDoc = (): ReportDocument => {
    const monthVals = (m: Record<string, number | string>) => types.map((t) => (m[t.code] as number) ?? 0);
    return {
      title: "Leave Analysis",
      fileName: `leave-analysis-${year}`,
      filters: labels([{ label: "Status", value: "Approved" }]),
      summary: stats,
      columns: [
        { header: "Month", width: 10 },
        ...types.map((t): ReportColumn => ({ header: `${t.code}\n${t.name}`, format: "number", width: 12 })),
        { header: "Total", format: "number", width: 8 },
      ],
      rows: byMonth.map((m) => {
        const vals = monthVals(m);
        return [m.month as string, ...vals.map((v) => v || null), { value: vals.reduce((s, v) => s + v, 0), bold: true }];
      }),
      totals: [{ value: "Total", bold: true }, ...types.map((t) => byType.get(t.id) ?? 0), total],
      footnote: "Approved leave only. Each application is counted in the month it starts.",
      sections: [
        {
          title: "By Leave Type",
          columns: [
            { header: "Leave Type", width: 24 },
            { header: "Days", format: "number", width: 8 },
            { header: "Share", format: "percent", width: 9 },
          ],
          rows: types.map((t) => {
            const days = byType.get(t.id) ?? 0;
            return [`${t.name} (${t.code})`, days, total ? Math.round((days / total) * 1000) / 10 : 0];
          }),
          totals: [{ value: "Total", bold: true }, total, 100],
        },
        {
          title: "By Department",
          columns: [
            { header: "Department", width: 24 },
            { header: "Days", format: "number", width: 8 },
            { header: "Employees", format: "number", width: 10 },
            { header: "Applications", format: "number", width: 12 },
          ],
          rows: byDept.map((d) => [d.name, d.days, d.people.size, d.apps]),
          totals: [{ value: "Total", bold: true }, total, people, rows.length],
        },
      ],
    };
  };

  return (
    <ReportFrame
      title="Leave Analysis"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      emptyMessage={`No approved leave in ${year}`}
      exportDoc={exportDoc}
      filters={
        <>
          <YearFilter value={year} onChange={setYear} />
          <ScopeFilters value={scope} onChange={setScope} />
        </>
      }
      summary={<StatRow items={stats} />}
    >
      <div className="space-y-6 p-5">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-ink-strong">Leave days by month (counted in the starting month)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byMonth} barSize={18}>
                <CartesianGrid vertical={false} stroke="var(--color-line)" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "var(--color-ink-muted)", fontSize: 12 }} />
                <YAxis allowDecimals tickLine={false} axisLine={false} tick={{ fill: "var(--color-ink-muted)", fontSize: 12 }} width={28} />
                <Tooltip cursor={{ fill: "var(--color-primary-25)" }} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                {types.map((t, i) => (
                  <Bar key={t.id} dataKey={t.code} name={t.name} stackId="a" fill={SERIES[i % SERIES.length]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="overflow-hidden rounded-sm border border-line">
            <Table>
              <THead>
                <tr>
                  <Th>Leave Type</Th>
                  <Th>Days</Th>
                  <Th>Share</Th>
                </tr>
              </THead>
              <TBody>
                {types.map((t, i) => {
                  const days = byType.get(t.id) ?? 0;
                  return (
                    <Tr key={t.id}>
                      <Td>
                        <span className="mr-2 inline-block size-2 rounded-full" style={{ background: SERIES[i % SERIES.length] }} />
                        {t.name} ({t.code})
                      </Td>
                      <Td className="font-medium text-ink">{days}</Td>
                      <Td>{total ? Math.round((days / total) * 100) : 0}%</Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </div>
          <div className="overflow-hidden rounded-sm border border-line">
            <Table>
              <THead>
                <tr>
                  <Th>Department</Th>
                  <Th>Days</Th>
                  <Th>Employees</Th>
                  <Th>{"Appli-\ncations"}</Th>
                </tr>
              </THead>
              <TBody>
                {byDept.map((d) => (
                  <Tr key={d.name}>
                    <Td className="text-ink">{d.name}</Td>
                    <Td className="font-medium text-ink">{d.days}</Td>
                    <Td>{d.people.size}</Td>
                    <Td>{d.apps}</Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        </div>
      </div>
    </ReportFrame>
  );
}
