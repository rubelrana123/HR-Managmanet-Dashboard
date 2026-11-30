import { EMPLOYEE_COLUMNS, employeeCells } from "@/components/shared/export-columns";
import type { Cell, ReportColumn } from "@/lib/report-export";
import { formatTime } from "@/lib/utils";
import { FLAG_META } from "../../constants";
import type { AttendanceFlag, DailyReportRow } from "../../types";

export { EMPLOYEE_COLUMNS, employeeCells };

/** Status cell coloured like the on-screen pill. */
export const flagCell = (flag: AttendanceFlag, text: string = FLAG_META[flag].label): Cell => ({ value: text, fill: FLAG_META[flag].hex });

/** Daily-record columns shared by Attendance, Extra Work Days, History and Job Card. */
export function dailyColumns({ employee = true, policy = false } = {}): ReportColumn[] {
  return [
    ...(employee ? EMPLOYEE_COLUMNS : []),
    { header: "Date", format: "date", width: 13 },
    { header: "In", align: "center", width: 8 },
    { header: "Out", align: "center", width: 8 },
    { header: "Worked", format: "duration", width: 9 },
    { header: "Late (min)", format: "number", width: 10 },
    { header: "Early Out (min)", format: "number", width: 11 },
    { header: "OT", format: "duration", width: 9 },
    { header: "Status", align: "center", width: 14 },
    { header: "Notes", width: 16 },
    ...(policy ? [{ header: "Policy", width: 18 }, { header: "Remarks", width: 28 }] : []),
  ];
}

export function dailyCells(r: DailyReportRow, { employee = true, policy = false } = {}): Cell[] {
  const notes = [r.isMissedOut && "Missed out", r.isManuallyEdited && "Edited"].filter(Boolean).join(", ");
  return [
    ...(employee ? employeeCells(r.employee) : []),
    r.attendanceDate,
    r.inTime ? formatTime(r.inTime) : "",
    r.outTime ? formatTime(r.outTime) : "",
    r.workingMinutes || null,
    r.lateMinutes || null,
    r.isEarlyOut ? r.earlyOutMinutes : null,
    r.overtimeMinutes || null,
    flagCell(r.flag),
    notes,
    ...(policy ? [r.attendancePolicy?.name ?? "", r.remarks ?? ""] : []),
  ];
}

/** Totals row for a set of daily records, aligned with `dailyColumns`. */
export function dailyTotals(rows: DailyReportRow[], { employee = true, policy = false } = {}): Cell[] {
  const sum = (fn: (r: DailyReportRow) => number) => rows.reduce((s, r) => s + fn(r), 0);
  return [
    ...(employee ? [{ value: "Total", bold: true }, `${new Set(rows.map((r) => r.employeeId)).size} employees`, ""] : []),
    employee ? `${rows.length} days` : { value: `Total · ${rows.length} days`, bold: true },
    "",
    "",
    sum((r) => r.workingMinutes),
    sum((r) => r.lateMinutes),
    sum((r) => (r.isEarlyOut ? r.earlyOutMinutes : 0)),
    sum((r) => r.overtimeMinutes),
    "",
    "",
    ...(policy ? ["", ""] : []),
  ];
}
