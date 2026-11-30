import type { Cell, ReportColumn } from "@/lib/report-export";
import type { EmployeeBrief } from "@/types/common";
import { employeeName } from "./employee-cell";

/** Standard employee columns at the start of every report export. */
export const EMPLOYEE_COLUMNS: ReportColumn[] = [
  { header: "Code", width: 10 },
  { header: "Employee", width: 24 },
  { header: "Department", width: 18 },
];

export const employeeCells = (e: EmployeeBrief): Cell[] => [e.employeeCode, employeeName(e), e.department?.name ?? ""];

/** Fills for request statuses in exports (same hues as the on-screen dots). */
export const REQUEST_STATUS_FILL: Record<string, string> = {
  PENDING: "#FDB022",
  APPROVED: "#12B76A",
  REJECTED: "#F04438",
  CANCELLED: "#98A2B3",
  DISCARDED: "#98A2B3",
};

export const statusCell = (status: string): Cell => ({
  value: status.charAt(0) + status.slice(1).toLowerCase(),
  fill: REQUEST_STATUS_FILL[status],
});
