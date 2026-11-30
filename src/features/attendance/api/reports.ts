"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type {
  AttendanceFlag,
  DailyReportRow,
  EmployeeBrief,
  PolicyAssignmentRow,
  Punch,
  SummaryReportRow,
} from "../types";
import { attendanceKeys } from "./keys";

export interface ReportParams {
  fromDate?: string;
  toDate?: string;
  branchId?: string;
  departmentId?: string;
  employeeId?: string;
  flag?: AttendanceFlag;
}

interface RangeResult<T> {
  fromDate: string;
  toDate: string;
  data: T[];
}

const reportKey = (name: string, p: object) => [...attendanceKeys.records(), "report", name, p] as const;

export function useDailyReport(params: ReportParams, enabled = true) {
  return useQuery({
    queryKey: reportKey("daily", params),
    queryFn: async () => (await api.get<RangeResult<DailyReportRow>>("/reports/attendance/daily", { ...params })).data,
    enabled,
  });
}

export function useSummaryReport(params: ReportParams) {
  return useQuery({
    queryKey: reportKey("summary", params),
    queryFn: async () => (await api.get<RangeResult<SummaryReportRow>>("/reports/attendance/summary", { ...params })).data,
  });
}

export function usePunchReport(params: ReportParams) {
  return useQuery({
    queryKey: reportKey("punches", params),
    queryFn: async () =>
      (await api.get<RangeResult<Punch & { employee: EmployeeBrief }>>("/reports/attendance/punches", { ...params })).data,
  });
}

export function usePolicyAssignment(params: { date?: string; branchId?: string; departmentId?: string }) {
  return useQuery({
    queryKey: [...attendanceKeys.settings(), "assignment", params],
    queryFn: async () =>
      (await api.get<{ date: string; data: PolicyAssignmentRow[] }>("/reports/attendance/policy-assignment", { ...params })).data,
  });
}
