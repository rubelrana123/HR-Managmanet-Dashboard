"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { AdjustmentReportRow, BalanceReportRow, LeaveReportRow, RequestStatus, VisitReportRow } from "../types";
import { leaveKeys } from "./keys";

interface ScopeParams {
  branchId?: string;
  departmentId?: string;
  employeeId?: string;
}

interface RangeParams extends ScopeParams {
  fromDate?: string;
  toDate?: string;
  status?: RequestStatus;
}

const key = (name: string, p: object) => [...leaveKeys.all, "report", name, p] as const;

export function useBalanceReport(params: ScopeParams & { year: number }) {
  return useQuery({
    queryKey: [...leaveKeys.balances(), "report", params],
    queryFn: async () => (await api.get<{ year: number; data: BalanceReportRow[] }>("/reports/leave/balances", { ...params })).data,
  });
}

export function useLeaveReport(params: RangeParams & { leaveTypeId?: string; decidedOnly?: boolean }) {
  return useQuery({
    queryKey: [...leaveKeys.applications(), "report", params],
    queryFn: async () =>
      (await api.get<{ fromDate: string; toDate: string; data: LeaveReportRow[] }>("/reports/leave/applications", { ...params })).data,
  });
}

export function useVisitReport(params: RangeParams) {
  return useQuery({
    queryKey: [...leaveKeys.visits(), "report", params],
    queryFn: async () =>
      (await api.get<{ fromDate: string; toDate: string; data: VisitReportRow[] }>("/reports/leave/visits", { ...params })).data,
  });
}

export function useAdjustmentReport(params: ScopeParams & { year: number }) {
  return useQuery({
    queryKey: key("adjustments", params),
    queryFn: async () => (await api.get<{ year: number; data: AdjustmentReportRow[] }>("/reports/leave/adjustments", { ...params })).data,
  });
}
