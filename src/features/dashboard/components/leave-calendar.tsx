"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, SectionCard } from "@/components/ui";
import { cn, toApiDate } from "@/lib/utils";
import type { LeaveCalendarDay } from "../types";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function buildMonth(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: first.getDay() }, () => null);
  for (let d = 1; d <= days; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7) cells.push(null);
  return cells;
}

export function LeaveCalendar({ days, today }: { days: LeaveCalendarDay[]; today: Date }) {
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const cells = useMemo(() => buildMonth(cursor.y, cursor.m), [cursor]);
  const byDate = useMemo(() => new Map(days.map((d) => [d.date, d.onLeave])), [days]);
  const todayKey = toApiDate(today);

  const shift = (delta: number) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const title = new Date(cursor.y, cursor.m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <SectionCard
      title="Leave Calendar"
      bodyClassName="p-5"
      actions={
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => shift(-1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-32 text-center text-sm font-semibold text-calendar-title">{title}</span>
          <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => shift(1)}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((w) => (
          <div key={w} className="py-2 text-xs font-semibold text-ink-muted">
            {w}
          </div>
        ))}
        {cells.map((date, i) => {
          if (!date) return <div key={i} />;
          const key = toApiDate(date);
          const count = byDate.get(key);
          return (
            <div
              key={key}
              className={cn(
                "flex h-14 flex-col items-center justify-center gap-1 rounded-sm text-sm text-ink-body",
                key === todayKey ? "bg-primary-200 font-semibold text-ink-strong" : "hover:bg-page-bg",
              )}
            >
              {date.getDate()}
              {count ? (
                <span className="flex items-center gap-1 text-[10px] text-ink-muted">
                  <span className="size-1.5 rounded-full bg-warning" />
                  {count}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
