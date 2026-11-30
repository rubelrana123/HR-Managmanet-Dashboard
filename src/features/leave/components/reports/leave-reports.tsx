"use client";

import { useMemo, useState } from "react";
import { Select, Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { EMPLOYEE_COLUMNS, employeeCells, statusCell } from "@/components/shared/export-columns";
import { ReportFrame, StatRow } from "@/components/shared/report-frame";
import { clean, ScopeFilters, useFilterLabels, YearFilter, type ScopeFilter } from "@/components/shared/report-filters";
import { RequestStatusPill } from "@/components/shared/request-status-pill";
import type { ReportColumn } from "@/lib/report-export";
import { formatDate, formatShortDate, formatTime } from "@/lib/utils";
import { useAdjustmentReport, useLeaveReport, useVisitReport } from "../../api/reports";
import { useLeaveTypes } from "../../api/setup";
import type { EmployeeBrief, RequestStatus } from "../../types";
import { dateSpan, visitSerial } from "../../utils";

const yearRange = () => {
  const y = new Date().getFullYear();
  return { fromDate: `${y}-01-01`, toDate: `${y}-12-31` };
};

const STATUS_OPTIONS = (["PENDING", "APPROVED", "REJECTED", "CANCELLED"] as RequestStatus[]).map((s) => ({
  label: s.charAt(0) + s.slice(1).toLowerCase(),
  value: s,
}));

// ── Leave summary ──

/** Leave Summary: approved leave days per employee per leave type in a range. */
export function LeaveSummaryReport() {
  const [range, setRange] = useState(yearRange);
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useLeaveReport(clean({ ...range, ...scope, status: "APPROVED" as const }));

  const { types, rows } = useMemo(() => {
    const typeMap = new Map<string, { id: string; code: string; name: string }>();
    const emp = new Map<string, { employee: EmployeeBrief; byType: Record<string, number>; total: number; count: number }>();
    for (const l of q.data?.data ?? []) {
      typeMap.set(l.leaveType.id, l.leaveType);
      const e = emp.get(l.employeeId) ?? { employee: l.employee, byType: {}, total: 0, count: 0 };
      e.byType[l.leaveType.id] = (e.byType[l.leaveType.id] ?? 0) + l.dayCount;
      e.total += l.dayCount;
      e.count += 1;
      emp.set(l.employeeId, e);
    }
    return {
      types: [...typeMap.values()].sort((a, b) => a.code.localeCompare(b.code)),
      rows: [...emp.values()].sort((a, b) => b.total - a.total),
    };
  }, [q.data]);

  const labels = useFilterLabels(scope, range);
  const typeTotal = (id: string) => rows.reduce((s, r) => s + (r.byType[id] ?? 0), 0);
  const stats = [
    { label: "Employees", value: rows.length },
    { label: "Leave days", value: rows.reduce((s, r) => s + r.total, 0) },
    ...types.map((t) => ({ label: t.name, value: typeTotal(t.id) })),
  ];

  return (
    <ReportFrame
      title="Leave Summary"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      emptyMessage="No approved leave in this range"
      exportDoc={() => ({
        title: "Leave Summary",
        fileName: `leave-summary-${range.fromDate}-to-${range.toDate}`,
        filters: labels([{ label: "Status", value: "Approved" }]),
        summary: stats,
        columns: [
          ...EMPLOYEE_COLUMNS,
          ...types.map((t): ReportColumn => ({ header: t.code, format: "number", width: 7 })),
          { header: "Total Days", format: "number", width: 9 },
          { header: "Applications", format: "number", width: 11 },
        ],
        rows: rows.map((r) => [
          ...employeeCells(r.employee),
          ...types.map((t) => r.byType[t.id] ?? null),
          { value: r.total, bold: true },
          r.count,
        ]),
        totals: [
          { value: "Total", bold: true },
          "",
          "",
          ...types.map((t) => typeTotal(t.id)),
          rows.reduce((s, r) => s + r.total, 0),
          rows.reduce((s, r) => s + r.count, 0),
        ],
        footnote: "Approved leave overlapping the period; each application's full day count is included.",
      })}
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
        </>
      }
      summary={<StatRow items={stats} />}
    >
      <Table>
        <THead>
          <tr>
            <Th>Employee</Th>
            {types.map((t) => (
              <Th key={t.id} title={t.name}>
                {t.code}
              </Th>
            ))}
            <Th>Total</Th>
            <Th>{"Appli-\ncations"}</Th>
          </tr>
        </THead>
        <TBody>
          {rows.map((r) => (
            <Tr key={r.employee.id}>
              <Td>
                <EmployeeCell employee={r.employee} />
              </Td>
              {types.map((t) => (
                <Td key={t.id}>{r.byType[t.id] ?? "—"}</Td>
              ))}
              <Td className="font-semibold text-ink">{r.total}</Td>
              <Td>{r.count}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}

// ── Approver history ──

/** Leave Approver History: who approved / rejected what, when, with remarks. */
export function ApproverHistoryReport() {
  const [range, setRange] = useState(yearRange);
  const [scope, setScope] = useState<ScopeFilter>({});
  const q = useLeaveReport(clean({ ...range, ...scope, decidedOnly: true }));
  const rows = [...(q.data?.data ?? [])].sort((a, b) => (b.actionAt ?? "").localeCompare(a.actionAt ?? ""));
  const approved = rows.filter((r) => r.status === "APPROVED").length;
  const labels = useFilterLabels(scope, range);
  const stats = [
    { label: "Decided", value: rows.length },
    { label: "Approved", value: approved },
    { label: "Rejected", value: rows.length - approved },
    { label: "Approvers", value: new Set(rows.map((r) => r.actionByName)).size },
  ];

  return (
    <ReportFrame
      title="Leave Approver History"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      emptyMessage="No decided applications in this range"
      exportDoc={() => ({
        title: "Leave Approver History",
        fileName: `leave-approver-history-${range.fromDate}-to-${range.toDate}`,
        filters: labels(),
        summary: stats,
        columns: [
          ...EMPLOYEE_COLUMNS,
          { header: "Leave Type", width: 16 },
          { header: "From", format: "date", width: 13 },
          { header: "To", format: "date", width: 13 },
          { header: "Days", format: "number", width: 6 },
          { header: "Decision", align: "center", width: 11 },
          { header: "Decided By", width: 18 },
          { header: "Decided At", align: "center", width: 17 },
          { header: "Remarks", width: 30 },
        ],
        rows: rows.map((r) => [
          ...employeeCells(r.employee),
          `${r.leaveType.name} (${r.leaveType.code})`,
          r.fromDate,
          r.toDate,
          r.dayCount,
          statusCell(r.status),
          r.actionByName ?? "",
          r.actionAt ? `${formatDate(r.actionAt)} ${formatTime(r.actionAt)}` : "",
          r.actionRemarks ?? "",
        ]),
      })}
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
        </>
      }
      summary={<StatRow items={stats} />}
    >
      <Table>
        <THead>
          <tr>
            <Th>Employee</Th>
            <Th>Leave</Th>
            <Th>Dates</Th>
            <Th>Days</Th>
            <Th>Decision</Th>
            <Th>{"Decided\nBy"}</Th>
            <Th>{"Decided\nAt"}</Th>
            <Th>Remarks</Th>
          </tr>
        </THead>
        <TBody>
          {rows.map((r) => (
            <Tr key={r.id}>
              <Td>
                <EmployeeCell employee={r.employee} />
              </Td>
              <Td>{r.leaveType.code}</Td>
              <Td className="whitespace-nowrap">{dateSpan(r.fromDate, r.toDate)}</Td>
              <Td>{r.dayCount}</Td>
              <Td>
                <RequestStatusPill status={r.status} />
              </Td>
              <Td>{r.actionByName ?? "—"}</Td>
              <Td className="whitespace-nowrap">{r.actionAt ? `${formatShortDate(r.actionAt)} ${formatTime(r.actionAt)}` : "—"}</Td>
              <Td className="max-w-56 truncate">{r.actionRemarks ?? "—"}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}

// ── Visit report ──

export function VisitReport() {
  const [range, setRange] = useState(yearRange);
  const [scope, setScope] = useState<ScopeFilter>({});
  const [status, setStatus] = useState<RequestStatus | "">("APPROVED");
  const q = useVisitReport(clean({ ...range, ...scope, status: status || undefined }));
  const rows = q.data?.data ?? [];
  const labels = useFilterLabels(scope, range);
  const stats = [
    { label: "Applications", value: rows.length },
    { label: "Visit days", value: rows.reduce((s, v) => s + v.dayCount, 0) },
    { label: "Clients / places", value: new Set(rows.map((v) => v.clientName.toLowerCase())).size },
  ];

  return (
    <ReportFrame
      title="Visit Report"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      exportDoc={() => ({
        title: "Visit Report",
        fileName: `visit-report-${range.fromDate}-to-${range.toDate}`,
        orientation: "landscape",
        filters: labels([{ label: "Status", value: status ? status.charAt(0) + status.slice(1).toLowerCase() : "All" }]),
        summary: stats,
        columns: [
          { header: "No.", width: 9 },
          ...EMPLOYEE_COLUMNS,
          { header: "From", format: "date", width: 13 },
          { header: "To", format: "date", width: 13 },
          { header: "Days", format: "number", width: 6 },
          { header: "Client / Place", width: 22 },
          { header: "Purpose", width: 32 },
          { header: "Status", align: "center", width: 11 },
          { header: "Decided By", width: 18 },
          { header: "Remarks", width: 24 },
        ],
        rows: rows.map((v) => [
          visitSerial(v.serialNo),
          ...employeeCells(v.employee),
          v.fromDate,
          v.toDate,
          v.dayCount,
          v.clientName,
          v.purpose,
          statusCell(v.status),
          v.actionByName ?? "",
          v.actionRemarks ?? "",
        ]),
        totals: ["", { value: "Total", bold: true }, "", "", "", "", rows.reduce((s, v) => s + v.dayCount, 0), "", "", "", "", ""],
      })}
      filters={
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
          <Select value={status} onChange={(e) => setStatus(e.target.value as RequestStatus | "")} options={STATUS_OPTIONS} placeholder="All Status" />
        </>
      }
      summary={<StatRow items={stats} />}
    >
      <Table>
        <THead>
          <tr>
            <Th>No.</Th>
            <Th>Employee</Th>
            <Th>Dates</Th>
            <Th>Days</Th>
            <Th>{"Client /\nPlace"}</Th>
            <Th>Purpose</Th>
            <Th>Status</Th>
            <Th>{"Decided\nBy"}</Th>
          </tr>
        </THead>
        <TBody>
          {rows.map((v) => (
            <Tr key={v.id}>
              <Td className="font-medium text-ink">{visitSerial(v.serialNo)}</Td>
              <Td>
                <EmployeeCell employee={v.employee} />
              </Td>
              <Td className="whitespace-nowrap">{dateSpan(v.fromDate, v.toDate)}</Td>
              <Td>{v.dayCount}</Td>
              <Td>{v.clientName}</Td>
              <Td className="max-w-64">
                <p className="line-clamp-2">{v.purpose}</p>
              </Td>
              <Td>
                <RequestStatusPill status={v.status} />
              </Td>
              <Td>{v.actionByName ?? "—"}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}

// ── Leave adjustment report ──

/** Leave Adjustment report: entitlement overrides, carry-forward and adjustments recorded for a year. */
export function LeaveAdjustmentReport() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [scope, setScope] = useState<ScopeFilter>({});
  const [leaveTypeId, setLeaveTypeId] = useState("");
  const types = useLeaveTypes();
  const q = useAdjustmentReport(clean({ year, ...scope }));
  const rows = (q.data?.data ?? []).filter((r) => !leaveTypeId || r.leaveType.id === leaveTypeId);
  const labels = useFilterLabels(scope, { year });
  const typeName = types.data?.find((t) => t.id === leaveTypeId)?.name;

  return (
    <ReportFrame
      title="Leave Adjustment"
      isLoading={q.isLoading}
      error={q.error}
      isEmpty={rows.length === 0}
      emptyMessage="No balance changes recorded for this year"
      exportDoc={() => ({
        title: "Leave Adjustment",
        fileName: `leave-adjustments-${year}`,
        filters: labels([{ label: "Leave type", value: typeName ?? "All" }]),
        summary: [
          { label: "Records", value: rows.length },
          { label: "Days carried", value: rows.reduce((s, r) => s + r.carried, 0) },
          { label: "Net adjustment", value: rows.reduce((s, r) => s + r.adjusted, 0) },
        ],
        columns: [
          ...EMPLOYEE_COLUMNS,
          { header: "Leave Type", width: 18 },
          { header: "Default Days", format: "number", width: 9 },
          { header: "Entitled", format: "number", width: 9 },
          { header: "Carried", format: "number", width: 8 },
          { header: "Adjusted", format: "number", width: 9 },
          { header: "Remarks", width: 30 },
          { header: "Updated", format: "date", width: 13 },
        ],
        rows: rows.map((r) => [
          ...employeeCells(r.employee),
          `${r.leaveType.name} (${r.leaveType.code})`,
          r.leaveType.yearlyDays,
          // an override that differs from the default is highlighted
          r.entitled !== null && r.entitled !== r.leaveType.yearlyDays ? { value: r.entitled, bold: true } : (r.entitled ?? r.leaveType.yearlyDays),
          r.carried,
          r.adjusted,
          r.remarks ?? "",
          r.updatedAt,
        ]),
        footnote: "Entitled in bold = overridden for this employee (otherwise the leave type's default days).",
      })}
      filters={
        <>
          <YearFilter value={year} onChange={setYear} />
          <ScopeFilters value={scope} onChange={setScope} withEmployee />
          <Select
            value={leaveTypeId}
            onChange={(e) => setLeaveTypeId(e.target.value)}
            options={(types.data ?? []).map((t) => ({ label: `${t.name} (${t.code})`, value: t.id }))}
            placeholder="All Leave Types"
          />
        </>
      }
    >
      <Table>
        <THead>
          <tr>
            <Th>Employee</Th>
            <Th>{"Leave\nType"}</Th>
            <Th>Entitled</Th>
            <Th>Carried</Th>
            <Th>Adjusted</Th>
            <Th>Remarks</Th>
            <Th>Updated</Th>
          </tr>
        </THead>
        <TBody>
          {rows.map((r) => (
            <Tr key={r.id}>
              <Td>
                <EmployeeCell employee={r.employee} />
              </Td>
              <Td>{r.leaveType.code}</Td>
              <Td>
                {r.entitled ?? r.leaveType.yearlyDays}
                {r.entitled !== null && r.entitled !== r.leaveType.yearlyDays && (
                  <span className="block text-xs text-ink-faint">default {r.leaveType.yearlyDays}</span>
                )}
              </Td>
              <Td>{r.carried}</Td>
              <Td>{r.adjusted > 0 ? `+${r.adjusted}` : r.adjusted}</Td>
              <Td className="max-w-64 truncate">{r.remarks ?? "—"}</Td>
              <Td className="whitespace-nowrap">{formatShortDate(r.updatedAt)}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </ReportFrame>
  );
}

