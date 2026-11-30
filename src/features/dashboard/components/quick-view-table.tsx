"use client";

import { useMemo, useState } from "react";
import { Avatar, Badge, PersonCell, SectionCard, StatusPill, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { QuickViewRow } from "../types";

type Filter = "All" | "A" | "P" | "L";

const filters: { key: Filter; tone: "primary" | "danger" | "success" | "info"; match: (r: QuickViewRow) => boolean }[] = [
  { key: "All", tone: "primary", match: () => true },
  { key: "A", tone: "danger", match: (r) => r.status === "Absent" },
  { key: "P", tone: "success", match: (r) => r.status === "Present" || r.status === "Delay" },
  { key: "L", tone: "info", match: (r) => r.status === "Leave" },
];

export function QuickViewTable({ rows }: { rows: QuickViewRow[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const visible = useMemo(() => rows.filter(filters.find((f) => f.key === filter)!.match), [rows, filter]);

  return (
    <SectionCard
      title="Quick View"
      actions={filters.map((f) => (
        <button
          key={f.key}
          onClick={() => setFilter(f.key)}
          aria-pressed={filter === f.key}
          className={cn("rounded-pill transition-opacity", filter !== f.key && "opacity-50 hover:opacity-80")}
        >
          <Badge tone={f.tone}>
            {f.key} {rows.filter(f.match).length}
          </Badge>
        </button>
      ))}
    >
      <div className="max-h-80">
        <Table>
          <THead>
            <tr>
              <Th>Employee</Th>
              <Th>{"In\nTime"}</Th>
              <Th>{"Out\nTime"}</Th>
              <Th>Status</Th>
            </tr>
          </THead>
          <TBody>
            {visible.map((r) => (
              <Tr key={r.id}>
                <Td>
                  <PersonCell name={r.name} sub={r.branch} avatar={<Avatar name={r.name} />} />
                </Td>
                <Td>{r.inTime ?? "—"}</Td>
                <Td>{r.outTime ?? "—"}</Td>
                <Td>
                  <StatusPill status={r.status} />
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </div>
    </SectionCard>
  );
}
