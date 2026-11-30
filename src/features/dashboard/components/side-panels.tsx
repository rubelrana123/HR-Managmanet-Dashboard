import { Megaphone } from "lucide-react";
import { Avatar, EmptyState, PersonCell, SectionCard } from "@/components/ui";
import { formatLongDate, formatShortDate } from "@/lib/utils";
import type { DashboardData } from "../types";

export function ClaimAmountCard({ claims }: { claims: DashboardData["claims"] }) {
  return (
    <SectionCard title="Claim Amount" className="min-h-80">
      {claims.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="divide-y divide-line-soft">
          {claims.map((c) => (
            <li key={c.category} className="flex justify-between px-5 py-3 text-sm">
              <span className="text-ink-body">{c.category}</span>
              <span className="font-semibold text-ink">৳ {c.amount.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export function NoticeList({ notices }: { notices: DashboardData["notices"] }) {
  return (
    <SectionCard title="Notice" className="min-h-80">
      {notices.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="divide-y divide-line-soft">
          {notices.map((n) => (
            <li key={n.id} className="flex gap-3 px-5 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-25 text-primary">
                <Megaphone className="size-4" strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-sm font-medium text-ink">{n.title}</p>
                <p className="text-xs text-ink-muted">{formatLongDate(n.date)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export function AttendanceMissedList({ rows }: { rows: DashboardData["attendanceMissed"] }) {
  return (
    <SectionCard title="Attendance Missed" className="min-h-80">
      {rows.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="divide-y divide-line-soft">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-2">
              <PersonCell name={r.name} sub={r.branch} avatar={<Avatar name={r.name} />} />
              <span className="shrink-0 text-xs text-ink-muted">{formatShortDate(r.date)}</span>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
