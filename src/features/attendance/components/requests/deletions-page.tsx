"use client";

import { QueryState, SectionCard, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { formatShortDate, formatTime } from "@/lib/utils";
import { useAttendanceDeletions } from "../../api/records";
import { useDateRange } from "@/hooks/use-date-range";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { EmployeeCell } from "@/components/shared/employee-cell";

/** Audit log of deleted daily records (delete them from Daily Attendance). */
export function DeletionsPage() {
  const [range, setRange] = useDateRange();
  const query = useAttendanceDeletions(range);
  const rows = query.data ?? [];

  return (
    <SectionCard title="Attendance Deletion Log" actions={<DateRangeFilter value={range} onChange={setRange} />}>
      <QueryState isLoading={query.isLoading} error={query.error} isEmpty={rows.length === 0} emptyMessage="No deletions in this range">
        <Table>
          <THead>
            <tr>
              <Th>Employee</Th>
              <Th>{"Attendance\nDate"}</Th>
              <Th>Reason</Th>
              <Th>{"Deleted\nAt"}</Th>
            </tr>
          </THead>
          <TBody>
            {rows.map((d) => (
              <Tr key={d.id}>
                <Td>
                  <EmployeeCell employee={d.employee} />
                </Td>
                <Td>{formatShortDate(d.attendanceDate)}</Td>
                <Td className="max-w-80">{d.reason}</Td>
                <Td className="whitespace-nowrap">
                  {formatShortDate(d.createdAt)} {formatTime(d.createdAt)}
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </QueryState>
    </SectionCard>
  );
}
