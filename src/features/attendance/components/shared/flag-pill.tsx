import { cn } from "@/lib/utils";
import { FLAG_META } from "../../constants";
import type { AttendanceFlag } from "../../types";

export function FlagPill({ flag, provisional }: { flag: AttendanceFlag; provisional?: boolean }) {
  const meta = FLAG_META[flag];
  return (
    <span
      title={provisional ? "Provisional — no record yet" : undefined}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill bg-surface-subtle px-2 py-1 text-xs font-medium text-ink-body",
        provisional && "italic",
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
      {meta.label}
    </span>
  );
}
