"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar, Badge, Input, PersonCell, SectionCard, Select, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import type { LeaveBalanceRow } from "../types";

export function LeaveBalanceTable({ rows }: { rows: LeaveBalanceRow[] }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");

  const types = useMemo(() => [...new Set(rows.map((r) => r.leaveType))].map((t) => ({ label: t, value: t })), [rows]);
  const visible = rows.filter(
    (r) => (!type || r.leaveType === type) && r.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <SectionCard
      title="Current Leave Balance"
      actions={
        <>
          <div className="w-48">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee"
              className="h-9"
              icon={<Search className="size-4" />}
            />
          </div>
          <Select value={type} onChange={(e) => setType(e.target.value)} options={types} placeholder="All Leave Types" />
        </>
      }
    >
      <div className="max-h-80">
        <Table>
          <THead>
            <tr>
              <Th>Employee</Th>
              <Th>{"Leave\nType"}</Th>
              <Th>Total</Th>
              <Th>Availed</Th>
              <Th>Remaining</Th>
            </tr>
          </THead>
          <TBody>
            {visible.map((r) => (
              <Tr key={r.id}>
                <Td>
                  <PersonCell name={r.name} sub={r.branch} avatar={<Avatar name={r.name} />} />
                </Td>
                <Td>{r.leaveType}</Td>
                <Td>{r.total}</Td>
                <Td>{r.availed}</Td>
                <Td>
                  <Badge>{r.remaining}</Badge>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </div>
    </SectionCard>
  );
}
