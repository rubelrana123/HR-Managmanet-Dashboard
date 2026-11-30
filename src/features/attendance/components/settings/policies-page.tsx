"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge, Button, QueryState, SectionCard, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { formatLongDate } from "@/lib/utils";
import { useDeletePolicy, usePolicies } from "../../api/settings";
import { WEEKDAYS } from "../../constants";
import type { AttendancePolicy } from "../../types";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PolicyFormDialog } from "./policy-form-dialog";

function scheduleSummary(p: AttendancePolicy) {
  const working = p.days.filter((d) => d.dayType === "WORKING");
  const first = working[0];
  if (!first) return "No working days";
  const uniform = working.every((d) => d.inTime === first.inTime && d.workingHours === first.workingHours);
  return uniform ? `${first.inTime} · ${first.workingHours}h · +${first.delayBufferMinutes}m buffer` : "Varies by weekday";
}

export function PoliciesPage() {
  const policies = usePolicies();
  const remove = useDeletePolicy();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AttendancePolicy | null>(null);
  const [deleting, setDeleting] = useState<AttendancePolicy | null>(null);
  const rows = policies.data ?? [];

  return (
    <>
      <SectionCard
        title="Attendance Policy"
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" /> New Policy
          </Button>
        }
      >
        <QueryState isLoading={policies.isLoading} error={policies.error} isEmpty={rows.length === 0} emptyMessage="No policies yet">
          <Table>
            <THead>
              <tr>
                <Th>Policy</Th>
                <Th>Schedule</Th>
                <Th>Weekend</Th>
                <Th>{"Effective\nFrom"}</Th>
                <Th>Mappings</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((p) => (
                <Tr key={p.id}>
                  <Td>
                    <p className="font-medium text-ink">{p.name}</p>
                    {!p.isActive && <p className="text-xs text-ink-faint">Inactive</p>}
                  </Td>
                  <Td>{scheduleSummary(p)}</Td>
                  <Td>
                    {p.days
                      .filter((d) => d.dayType === "WEEKEND")
                      .map((d) => WEEKDAYS[d.weekday]?.slice(0, 3))
                      .join(", ") || "—"}
                  </Td>
                  <Td className="whitespace-nowrap">{formatLongDate(p.effectiveFrom)}</Td>
                  <Td>
                    <Badge>{p._count?.mappings ?? 0}</Badge>
                  </Td>
                  <Td>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit"
                        onClick={() => {
                          setEditing(p);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setDeleting(p)}>
                        <Trash2 className="size-4 text-danger" />
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </QueryState>
      </SectionCard>

      <PolicyFormDialog open={formOpen} policy={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete policy"
        isPending={remove.isPending}
        error={remove.error}
        onClose={() => {
          remove.reset();
          setDeleting(null);
        }}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      >
        <p>
          Delete <strong>{deleting?.name}</strong>? Employees mapped to it fall back to the next matching policy. Only admins can
          delete policies.
        </p>
      </ConfirmDialog>
    </>
  );
}
