import type { ApprovalParams, DailyAttendanceParams, DateRangeParams, ReconciliationParams } from "../types";

/** Hierarchical keys: invalidating a prefix (e.g. `attendanceKeys.records`) refreshes everything under it. */
export const attendanceKeys = {
  all: ["attendance"] as const,

  records: () => [...attendanceKeys.all, "records"] as const,
  today: (p: { branchId?: string; departmentId?: string }) => [...attendanceKeys.records(), "today", p] as const,
  summary: (p: DateRangeParams) => [...attendanceKeys.records(), "summary", p] as const,
  missed: (p: DateRangeParams) => [...attendanceKeys.records(), "missed", p] as const,
  daily: (p: DailyAttendanceParams) => [...attendanceKeys.records(), "daily", p] as const,
  dailyDetail: (id: string) => [...attendanceKeys.records(), "daily-detail", id] as const,
  deletions: (p: DateRangeParams) => [...attendanceKeys.records(), "deletions", p] as const,

  approvals: (p: ApprovalParams) => [...attendanceKeys.all, "approvals", p] as const,
  reconciliations: (p: ReconciliationParams) => [...attendanceKeys.all, "reconciliations", p] as const,

  settings: () => [...attendanceKeys.all, "settings"] as const,
  policies: () => [...attendanceKeys.settings(), "policies"] as const,
  mappings: () => [...attendanceKeys.settings(), "mappings"] as const,
  holidays: (year: number) => [...attendanceKeys.settings(), "holidays", year] as const,
  hotspots: () => [...attendanceKeys.settings(), "hotspots"] as const,
  configuration: () => [...attendanceKeys.settings(), "configuration"] as const,
};
