"use client";

import { Check, MapPin, X } from "lucide-react";
import { useState } from "react";
import { Button, Pagination, QueryState, SectionCard, Table, TBody, Tabs, Td, Th, THead, Tr } from "@/components/ui";
import { formatShortDate, formatTime } from "@/lib/utils";
import { useDecidePunch, usePunchApprovals } from "../../api/requests";
import { useDateRange } from "@/hooks/use-date-range";
import type { Punch, PunchStatus } from "../../types";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { DecisionDialog, type Decision } from "@/components/shared/decision-dialog";
import { EmployeeCell, employeeName } from "@/components/shared/employee-cell";
import { RequestStatusPill } from "@/components/shared/request-status-pill";

const STATUS_TABS: { label: string; value: PunchStatus }[] = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
];

const mapsUrl = (p: Punch) => `https://www.google.com/maps?q=${p.latitude},${p.longitude}`;

/** Out-of-zone app punches waiting for a supervisor / HR decision. */
export function PunchApprovalsPage() {
  const [status, setStatus] = useState<PunchStatus>("PENDING");
  const [range, setRange] = useDateRange();
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<{ punch: Punch; decision: Decision } | null>(null);

  const query = usePunchApprovals({ ...range, status, page, limit: 20 });
  const decide = useDecidePunch();
  const rows = query.data?.data ?? [];

  return (
    <>
      <SectionCard
        title="Remote Attendance Approval"
        actions={
          <>
            <Tabs
              value={status}
              onChange={(s) => {
                setStatus(s);
                setPage(1);
              }}
              options={STATUS_TABS}
            />
            <DateRangeFilter
              value={range}
              onChange={(r) => {
                setRange(r);
                setPage(1);
              }}
            />
          </>
        }
      >
        <QueryState isLoading={query.isLoading} error={query.error} isEmpty={rows.length === 0} emptyMessage="Nothing to review">
          <Table>
            <THead>
              <tr>
                <Th>Employee</Th>
                <Th>Date</Th>
                <Th>Time</Th>
                <Th>Type</Th>
                <Th>Location</Th>
                <Th>{"Nearest\nHotspot"}</Th>
                <Th>Status</Th>
                {status === "PENDING" && <Th className="text-right">Decision</Th>}
              </tr>
            </THead>
            <TBody>
              {rows.map((p) => (
                <Tr key={p.id}>
                  <Td>
                    <EmployeeCell employee={p.employee} />
                  </Td>
                  <Td className="whitespace-nowrap">{formatShortDate(p.attendanceDate)}</Td>
                  <Td>{formatTime(p.punchTime)}</Td>
                  <Td>{p.punchType}</Td>
                  <Td className="max-w-60">
                    {p.latitude != null ? (
                      <a href={mapsUrl(p)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                        <MapPin className="size-3.5 shrink-0" />
                        <span className="truncate">{p.address ?? `${p.latitude.toFixed(5)}, ${p.longitude?.toFixed(5)}`}</span>
                      </a>
                    ) : (
                      "—"
                    )}
                  </Td>
                  <Td>
                    {p.hotspot?.name ?? "—"}
                    {p.distanceMeters != null && <span className="block text-xs text-ink-faint">{Math.round(p.distanceMeters)} m away</span>}
                  </Td>
                  <Td>
                    <RequestStatusPill status={p.status} />
                  </Td>
                  {status === "PENDING" && (
                    <Td>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" aria-label="Approve" onClick={() => setTarget({ punch: p, decision: "APPROVED" })}>
                          <Check className="size-4 text-success-strong" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Reject" onClick={() => setTarget({ punch: p, decision: "REJECTED" })}>
                          <X className="size-4 text-danger" />
                        </Button>
                      </div>
                    </Td>
                  )}
                </Tr>
              ))}
            </TBody>
          </Table>
        </QueryState>
        <Pagination meta={query.data?.meta} onPageChange={setPage} noun="punches" />
      </SectionCard>

      <DecisionDialog
        decision={target?.decision ?? null}
        isPending={decide.isPending}
        error={decide.error}
        onClose={() => {
          decide.reset();
          setTarget(null);
        }}
        onConfirm={(remarks) =>
          target &&
          decide.mutate(
            { id: target.punch.id, status: target.decision, remarks: remarks || undefined },
            { onSuccess: () => setTarget(null) },
          )
        }
        summary={
          target && (
            <>
              <strong>{employeeName(target.punch.employee)}</strong> punched {target.punch.punchType} at{" "}
              {formatTime(target.punch.punchTime)} on {formatShortDate(target.punch.attendanceDate)}
              {target.punch.address && <> from {target.punch.address}</>}.
            </>
          )
        }
      />
    </>
  );
}
