"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Select } from "@/components/ui";
import { EmployeePicker, useEmployees } from "@/features/employees";
import { useBranches, useDepartments } from "@/features/organization";
import { formatDate } from "@/lib/utils";

export interface ScopeFilter {
  branchId?: string;
  departmentId?: string;
  employeeId?: string;
}

/** Branch / department (and optionally employee) filter chips. Empty string = all. */
export function ScopeFilters({
  value,
  onChange,
  withEmployee,
  employeeRequired,
}: {
  value: ScopeFilter;
  onChange: (v: ScopeFilter) => void;
  withEmployee?: boolean;
  employeeRequired?: boolean;
}) {
  const branches = useBranches();
  const departments = useDepartments();
  return (
    <>
      {withEmployee && (
        <div className="w-64">
          <EmployeePicker
            value={value.employeeId ?? ""}
            onChange={(e) => onChange({ ...value, employeeId: e.target.value || undefined })}
            placeholder={employeeRequired ? "Select employee" : "All employees"}
            className="h-9"
          />
        </div>
      )}
      {!employeeRequired && (
        <>
          <Select
            value={value.branchId ?? ""}
            onChange={(e) => onChange({ ...value, branchId: e.target.value || undefined })}
            options={branches.data?.options ?? []}
            placeholder="All Branches"
          />
          <Select
            value={value.departmentId ?? ""}
            onChange={(e) => onChange({ ...value, departmentId: e.target.value || undefined })}
            options={departments.data?.options ?? []}
            placeholder="All Departments"
          />
        </>
      )}
    </>
  );
}

/** "YYYY-MM" month picker. */
export function MonthFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="month"
      aria-label="Month"
      value={value}
      onChange={(e) => e.target.value && onChange(e.target.value)}
      className="h-9 rounded-sm bg-primary-25 px-3 text-sm text-ink-body focus:outline-none"
    />
  );
}

export function YearFilter({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center">
      <Button variant="ghost" size="icon" aria-label="Previous year" onClick={() => onChange(value - 1)}>
        <ChevronLeft className="size-4" />
      </Button>
      <span className="w-12 text-center text-sm font-semibold text-calendar-title">{value}</span>
      <Button variant="ghost" size="icon" aria-label="Next year" onClick={() => onChange(value + 1)}>
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}

/** "2026-11" → { fromDate: "2026-11-01", toDate: "2026-11-30" } */
export function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const last = new Date(y, m, 0).getDate();
  return { fromDate: `${month}-01`, toDate: `${month}-${String(last).padStart(2, "0")}` };
}

export const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

/**
 * Human-readable filter lines for export headers, e.g. Period, Branch, Department, Employee.
 * Reuses the cached lookups the filter controls already loaded.
 */
export function useFilterLabels(
  scope: ScopeFilter,
  period?: { fromDate: string; toDate: string } | { month: string } | { year: number } | { date: string },
) {
  const branches = useBranches();
  const departments = useDepartments();
  // same query (and cache entry) as EmployeePicker
  const employees = useEmployees({ limit: 100, sortBy: "employeeCode", sortOrder: "asc" });

  return (extra: { label: string; value: string }[] = []) => {
    const out: { label: string; value: string }[] = [];
    if (period) {
      if ("fromDate" in period) out.push({ label: "Period", value: `${formatDate(period.fromDate)} – ${formatDate(period.toDate)}` });
      else if ("month" in period) {
        const [y, m] = period.month.split("-").map(Number) as [number, number];
        out.push({ label: "Month", value: new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }) });
      } else if ("year" in period) out.push({ label: "Year", value: String(period.year) });
      else out.push({ label: "Date", value: formatDate(period.date) });
    }
    const name = (items: { id: string; name: string }[] | undefined, id?: string) => items?.find((i) => i.id === id)?.name ?? id;
    out.push({ label: "Branch", value: scope.branchId ? (name(branches.data?.items, scope.branchId) ?? "") : "All" });
    out.push({ label: "Department", value: scope.departmentId ? (name(departments.data?.items, scope.departmentId) ?? "") : "All" });
    if (scope.employeeId) {
      const e = employees.data?.data.find((x) => x.id === scope.employeeId);
      out.push({ label: "Employee", value: e ? `${e.employeeCode} — ${[e.firstName, e.lastName].filter(Boolean).join(" ")}` : scope.employeeId });
    }
    return [...out, ...extra];
  };
}

/** Drops empty filter values so they aren't sent / don't bust the cache. */
export const clean = <T extends object>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "")) as T;
