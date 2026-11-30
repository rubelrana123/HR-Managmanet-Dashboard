"use client";

import { CalendarClock, CalendarX, FileClock, Navigation, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { QueryState, SectionCard, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { cn, toApiDate } from "@/lib/utils";
import { useLeaveApplications, useLeaveCount, useVisitApplications } from "../../api/applications";
import type { LeaveApplication } from "../../types";
import { DAY_TYPE_LABEL, dateSpan } from "../../utils";

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function Tile({
  label,
  value,
  icon: Icon,
  tone,
  href,
}: {
  label: string;
  value: number | undefined;
  icon: LucideIcon;
  tone: "blue" | "orange";
  href: string;
}) {
  return (
    <Link href={href} className="flex h-[100px] items-center gap-4 rounded-lg bg-surface p-5 transition-shadow hover:shadow-card-hover">
      <span
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-full",
          tone === "blue" ? "bg-primary-25 text-primary" : "bg-accent-orange-25 text-accent-orange",
        )}
      >
        <Icon className="size-6" strokeWidth={1.5} />
      </span>
      <div>
        <p className="text-base font-medium text-ink-muted">{label}</p>
        <p className="text-2xl font-semibold leading-8 text-ink">{value ?? "—"}</p>
      </div>
    </Link>
  );
}

function LeaveList({ title, rows, isLoading, error }: { title: string; rows: LeaveApplication[]; isLoading: boolean; error: unknown }) {
  return (
    <SectionCard title={title}>
      <QueryState isLoading={isLoading} error={error} isEmpty={rows.length === 0} emptyMessage="Nobody">
        <div className="max-h-96">
          <Table>
            <THead>
              <tr>
                <Th>Employee</Th>
                <Th>Type</Th>
                <Th>Dates</Th>
                <Th>Days</Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((l) => (
                <Tr key={l.id}>
                  <Td>
                    <EmployeeCell employee={l.employee} />
                  </Td>
                  <Td>
                    <span className="font-medium text-ink">{l.leaveType.code}</span>
                    {l.dayType !== "FULL" && <span className="block text-xs">{DAY_TYPE_LABEL[l.dayType]}</span>}
                  </Td>
                  <Td className="whitespace-nowrap">{dateSpan(l.fromDate, l.toDate)}</Td>
                  <Td>{l.dayCount}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      </QueryState>
    </SectionCard>
  );
}

export function LeaveDashboard() {
  const now = new Date();
  const today = toApiDate(now);
  const tomorrow = toApiDate(addDays(now, 1));
  const in30 = toApiDate(addDays(now, 30));

  const pending = useLeaveCount({ status: "PENDING" });
  const onLeaveToday = useLeaveApplications({ status: "APPROVED", fromDate: today, toDate: today, limit: 100 });
  const onLeaveTomorrow = useLeaveCount({ status: "APPROVED", fromDate: tomorrow, toDate: tomorrow });
  const upcoming = useLeaveApplications({ status: "APPROVED", fromDate: tomorrow, toDate: in30, limit: 100 });
  const pendingVisits = useVisitApplications({ status: "PENDING", limit: 1 });

  const upcomingRows = [...(upcoming.data?.data ?? [])].sort((a, b) => a.fromDate.localeCompare(b.fromDate));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Tile label="On leave today" value={onLeaveToday.data?.meta?.total} icon={CalendarX} tone="blue" href="#on-leave-today" />
        <Tile label="On leave tomorrow" value={onLeaveTomorrow.data} icon={CalendarClock} tone="blue" href="#upcoming" />
        <Tile
          label="Pending Leave Application"
          value={pending.data}
          icon={FileClock}
          tone="orange"
          href="/leave/operation/leave-application"
        />
        <Tile
          label="Pending Visit Application"
          value={pendingVisits.data?.meta?.total}
          icon={Navigation}
          tone="orange"
          href="/leave/operation/visit-application"
        />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div id="on-leave-today">
          <LeaveList
            title="On Leave Today"
            rows={onLeaveToday.data?.data ?? []}
            isLoading={onLeaveToday.isLoading}
            error={onLeaveToday.error}
          />
        </div>
        <div id="upcoming">
          <LeaveList title="Upcoming Leave · Next 30 Days" rows={upcomingRows} isLoading={upcoming.isLoading} error={upcoming.error} />
        </div>
      </div>
    </div>
  );
}
