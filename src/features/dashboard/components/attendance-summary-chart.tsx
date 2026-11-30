"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DateRangeChip, SectionCard } from "@/components/ui";
import type { AttendanceSummaryPoint } from "../types";

// Series colours read from the design tokens so the chart follows the theme.
const series: { key: keyof Omit<AttendanceSummaryPoint, "day">; color: string }[] = [
  { key: "Present", color: "var(--color-success)" },
  { key: "Delay", color: "var(--color-warning)" },
  { key: "Absent", color: "var(--color-danger)" },
  { key: "Leave", color: "var(--color-info)" },
  { key: "Visit", color: "var(--color-visit)" },
  { key: "Weekend", color: "var(--color-weekend)" },
];

export function AttendanceSummaryChart({ data, from, to }: { data: AttendanceSummaryPoint[]; from: Date; to: Date }) {
  return (
    <SectionCard title="Attendance Summary" actions={<DateRangeChip from={from} to={to} />} bodyClassName="p-5">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={14}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--color-ink-muted)", fontSize: 12 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--color-ink-muted)", fontSize: 12 }} width={28} />
            <Tooltip cursor={{ fill: "var(--color-primary-25)" }} contentStyle={{ borderRadius: 8, borderColor: "var(--color-line)", fontSize: 12 }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            {series.map((s, i) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                stackId="a"
                fill={s.color}
                radius={i === series.length - 1 ? [4, 4, 0, 0] : 0}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
