"use client";

import { CalendarDays } from "lucide-react";

interface Range {
  fromDate: string;
  toDate: string;
}

const inputCls =
  "h-9 rounded-sm bg-transparent px-1 text-sm text-ink-body focus:outline-none [&::-webkit-calendar-picker-indicator]:opacity-60";

/** Two native date inputs styled as the design system's primary-25 range chip. */
export function DateRangeFilter({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <div className="inline-flex h-9 items-center gap-1 rounded-sm bg-primary-25 px-2">
      <CalendarDays className="size-4 text-primary" strokeWidth={1.5} />
      <input
        type="date"
        aria-label="From date"
        value={value.fromDate}
        max={value.toDate}
        onChange={(e) => e.target.value && onChange({ ...value, fromDate: e.target.value })}
        className={inputCls}
      />
      <span className="text-ink-muted">-</span>
      <input
        type="date"
        aria-label="To date"
        value={value.toDate}
        min={value.fromDate}
        onChange={(e) => e.target.value && onChange({ ...value, toDate: e.target.value })}
        className={inputCls}
      />
    </div>
  );
}
