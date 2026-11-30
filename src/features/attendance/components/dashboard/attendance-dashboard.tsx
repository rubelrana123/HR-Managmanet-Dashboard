"use client";

import { RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button, QueryState, SectionCard, Select, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { useBranches, useDepartments } from "@/features/organization";
import { cn, formatShortDate, formatTime } from "@/lib/utils";
import { useAttendanceSummary, useMissedAttendance, useTodayBoard } from "../../api/records";
import { FLAG_META } from "../../constants";
import { useDateRange } from "@/hooks/use-date-range";
import type { AttendanceFlag } from "../../types";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { FlagPill } from "../shared/flag-pill";

/** Tiles shown on the board; leave variants are folded into "Leave". */
const TILES: { label: string; flags: AttendanceFlag[] }[] = [
  { label: "Present", flags: ["P"] },
  { label: "Delay", flags: ["D", "E"] },
  { label: "Absent", flags: ["A"] },
  { label: "Leave", flags: ["L", "LFH", "LSH", "HL"] },
  { label: "Visit", flags: ["V"] },
  { label: "Holiday / Weekend", flags: ["H", "W"] },
];

const CHART_SERIES: AttendanceFlag[] = ["P", "D", "E", "A", "L", "V", "H", "W"];

function TodayBoardSection() {
  const [branchId, setBranchId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [active, setActive] = useState<number | null>(null);
  const branches = useBranches();
  const departments = useDepartments();
  const board = useTodayBoard({ branchId: branchId || undefined, departmentId: departmentId || undefined });

  const counts = board.data?.flagCounts ?? {};
  const rows = useMemo(() => {
    const all = board.data?.data ?? [];
    const tile = active === null ? null : TILES[active];
    return tile ? all.filter((r) => tile.flags.includes(r.flag)) : all;
  }, [board.data, active]);

  return (
    <>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-6">
        {TILES.map((t, i) => {
          const value = t.flags.reduce((s, f) => s + (counts[f] ?? 0), 0);
          return (
            <button
              key={t.label}
              onClick={() => setActive(active === i ? null : i)}
              aria-pressed={active === i}
              className={cn(
                "flex items-center gap-3 rounded-lg bg-surface p-5 text-left transition-shadow hover:shadow-card-hover",
                active === i && "ring-2 ring-primary",
              )}
            >
              <span className="size-3 shrink-0 rounded-full" style={{ background: FLAG_META[t.flags[0]!].color }} />
              <span>
                <span className="block text-sm font-medium text-ink-muted">{t.label}</span>
                <span className="block text-2xl font-semibold text-ink">{board.isLoading ? "—" : value}</span>
              </span>
            </button>
          );
        })}
      </div>

      <SectionCard
        title={`Today's Attendance${board.data ? ` · ${formatShortDate(board.data.date)}` : ""}`}
        actions={
          <>
            <Select value={branchId} onChange={(e) => setBranchId(e.target.value)} options={branches.data?.options ?? []} placeholder="All Branches" />
            <Select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              options={departments.data?.options ?? []}
              placeholder="All Departments"
            />
            <Button variant="ghost" size="icon" aria-label="Refresh" onClick={() => board.refetch()}>
              <RefreshCw className={cn("size-4", board.isFetching && "animate-spin")} />
            </Button>
          </>
        }
      >
        <QueryState isLoading={board.isLoading} error={board.error} isEmpty={rows.length === 0}>
          <div className="max-h-[28rem]">
            <Table>
              <THead>
                <tr>
                  <Th>Employee</Th>
                  <Th>Department</Th>
                  <Th>{"In\nTime"}</Th>
                  <Th>{"Out\nTime"}</Th>
                  <Th>Late</Th>
                  <Th>Status</Th>
                </tr>
              </THead>
              <TBody>
                {rows.map((r) => (
                  <Tr key={r.employee.id}>
                    <Td>
                      <EmployeeCell employee={r.employee} />
                    </Td>
                    <Td>{r.employee.department?.name ?? "—"}</Td>
                    <Td>{formatTime(r.attendance?.inTime)}</Td>
                    <Td>{formatTime(r.attendance?.outTime)}</Td>
                    <Td>{r.attendance?.lateMinutes ? `${r.attendance.lateMinutes}m` : "—"}</Td>
                    <Td>
                      <FlagPill flag={r.flag} provisional={r.isProvisional} />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        </QueryState>
      </SectionCard>
    </>
  );
}

function SummaryChart() {
  const [range, setRange] = useDateRange();
  const summary = useAttendanceSummary(range);
  const data = useMemo(
    () => (summary.data?.data ?? []).map((d) => ({ day: d.date.slice(8), ...d.flags })),
    [summary.data],
  );

  return (
    <SectionCard title="Attendance Summary" actions={<DateRangeFilter value={range} onChange={setRange} />} bodyClassName="p-5">
      <QueryState isLoading={summary.isLoading} error={summary.error}>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barSize={14}>
              <CartesianGrid vertical={false} stroke="var(--color-line)" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--color-ink-muted)", fontSize: 12 }} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--color-ink-muted)", fontSize: 12 }} width={28} />
              <Tooltip cursor={{ fill: "var(--color-primary-25)" }} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              {CHART_SERIES.map((f) => (
                <Bar key={f} dataKey={f} name={FLAG_META[f].label} stackId="a" fill={FLAG_META[f].color} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </QueryState>
    </SectionCard>
  );
}

function MissedList() {
  const [range, setRange] = useDateRange();
  const missed = useMissedAttendance(range);
  const rows = missed.data ?? [];

  return (
    <SectionCard title="Attendance Missed" actions={<DateRangeFilter value={range} onChange={setRange} />}>
      <QueryState isLoading={missed.isLoading} error={missed.error} isEmpty={rows.length === 0} emptyMessage="No missed punches">
        <ul className="scrollbar-thin max-h-80 divide-y divide-line-soft overflow-y-auto">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-2">
              <EmployeeCell employee={r.employee} />
              <div className="shrink-0 text-right text-xs text-ink-muted">
                <p>{formatShortDate(r.attendanceDate)}</p>
                <p>In {formatTime(r.inTime)}</p>
              </div>
            </li>
          ))}
        </ul>
      </QueryState>
    </SectionCard>
  );
}

export function AttendanceDashboard() {
  return (
    <div className="space-y-5">
      <TodayBoardSection />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <SummaryChart />
        </div>
        <div className="xl:col-span-4">
          <MissedList />
        </div>
      </div>
    </div>
  );
}
