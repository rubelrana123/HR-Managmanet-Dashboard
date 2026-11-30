import { cn } from "@/lib/utils";

const statusDot: Record<string, string> = {
  PENDING: "bg-warning",
  APPROVED: "bg-success",
  REJECTED: "bg-danger",
  CANCELLED: "bg-ink-faint",
  DISCARDED: "bg-ink-faint",
};

/** Neutral pill with a coloured dot for request / punch statuses. */
export function RequestStatusPill({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-subtle px-2 py-1 text-xs font-medium text-ink-body">
      <span className={cn("size-1.5 rounded-full", statusDot[status] ?? "bg-ink-faint")} aria-hidden />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
