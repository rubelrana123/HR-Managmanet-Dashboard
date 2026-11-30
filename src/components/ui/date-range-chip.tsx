import { CalendarDays } from "lucide-react";
import { formatDate } from "@/lib/utils";

/** Read-only date range chip ("DD-MM-YYYY - DD-MM-YYYY"). Swap for a real picker when filters are wired. */
export function DateRangeChip({ from, to }: { from: Date; to: Date }) {
  return (
    <span className="inline-flex h-9 items-center gap-2 rounded-sm bg-primary-25 px-3 text-sm text-ink-body">
      <CalendarDays className="size-4 text-primary" strokeWidth={1.5} />
      {formatDate(from)} - {formatDate(to)}
    </span>
  );
}
