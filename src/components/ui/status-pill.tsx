import { cn } from "@/lib/utils";

export type AttendanceStatus = "Present" | "Absent" | "Delay" | "Visit" | "Leave" | "Weekend";
export type TaskStatus = "Pending" | "In Progress" | "Completed";
export type Status = AttendanceStatus | TaskStatus;

const dot: Record<Status, string> = {
  Present: "bg-success",
  Absent: "bg-danger",
  Delay: "bg-warning",
  Visit: "bg-visit",
  Leave: "bg-info",
  Weekend: "bg-weekend",
  Pending: "bg-danger",
  "In Progress": "bg-warning",
  Completed: "bg-success",
};

/** Single-word status on a surface-subtle pill with a colored dot (colour only in the dot keeps text readable). */
export function StatusPill({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill bg-surface-subtle px-2 py-1 text-xs font-medium text-ink-body",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", dot[status])} aria-hidden />
      {status}
    </span>
  );
}
