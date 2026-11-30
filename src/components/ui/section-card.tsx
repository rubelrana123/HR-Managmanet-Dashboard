import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: string;
  /** Tools shown on the right of the header (search, date range, selects, badges). */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Every dashboard section: surface, radius-lg, flat; 60px header divided by a 1px line. */
export function SectionCard({ title, actions, children, className, bodyClassName }: SectionCardProps) {
  return (
    <section className={cn("flex flex-col overflow-hidden rounded-lg bg-surface", className)}>
      <header className="flex min-h-[60px] flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <h2 className="text-lg font-semibold leading-7 text-ink">{title}</h2>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      <div className={cn("flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}
