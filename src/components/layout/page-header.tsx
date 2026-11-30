import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({ title, trail, actions }: { title: string; trail?: string[]; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 pb-5">
      <div>
        {trail && trail.length > 1 && (
          <ol className="mb-1 flex flex-wrap items-center gap-1 text-xs text-ink-muted">
            {trail.slice(0, -1).map((t) => (
              <li key={t} className="flex items-center gap-1">
                {t} <ChevronRight className="size-3" />
              </li>
            ))}
          </ol>
        )}
        <h1 className="text-xl font-bold text-ink">{title}</h1>
      </div>
      {actions}
    </div>
  );
}
