"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { SectionCard, type TaskStatus } from "@/components/ui";

const colors: Record<TaskStatus, string> = {
  Pending: "var(--color-danger)",
  "In Progress": "var(--color-warning)",
  Completed: "var(--color-success)",
};

export function TaskStatusDonut({ data }: { data: Record<TaskStatus, number> }) {
  const entries = (Object.keys(colors) as TaskStatus[]).map((name) => ({ name, value: data[name] }));
  const total = entries.reduce((s, e) => s + e.value, 0);

  return (
    <SectionCard title="Task Status" bodyClassName="p-5">
      <div className="relative h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={entries} dataKey="value" innerRadius="62%" outerRadius="90%" paddingAngle={2} stroke="none">
              {entries.map((e) => (
                <Cell key={e.name} fill={colors[e.name]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-ink">{total}</span>
          <span className="text-xs text-ink-muted">Total Tasks</span>
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {entries.map((e) => (
          <li key={e.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-ink-body">
              <span className="size-2 rounded-full" style={{ background: colors[e.name] }} />
              {e.name}
            </span>
            <span className="font-semibold text-ink">{e.value}</span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
