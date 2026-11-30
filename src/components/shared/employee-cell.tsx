import { Avatar, PersonCell } from "@/components/ui";
import type { EmployeeBrief } from "@/types/common";

export const employeeName = (e?: Pick<EmployeeBrief, "firstName" | "lastName"> | null) =>
  e ? [e.firstName, e.lastName].filter(Boolean).join(" ") : "—";

export function EmployeeCell({ employee }: { employee?: EmployeeBrief | null }) {
  const name = employeeName(employee);
  const sub = [employee?.employeeCode, employee?.designation?.name ?? employee?.branch?.name].filter(Boolean).join(" · ");
  return <PersonCell name={name} sub={sub} avatar={<Avatar name={name} />} />;
}
