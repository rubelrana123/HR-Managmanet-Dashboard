"use client";

import { cn } from "@/lib/utils";

/** Segmented status filter (Pending / Approved / …). */
export function Tabs<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { label: string; value: T }[];
}) {
  return (
    <div role="tablist" className="inline-flex rounded-sm bg-page-bg p-1">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors",
            value === o.value ? "bg-surface text-primary shadow-navbar" : "text-ink-muted hover:text-ink-body",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
