"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { attendanceKeys } from "@/features/attendance";
import { api } from "@/lib/api-client";
import type {
  ApplyLeavePayload,
  ApplyVisitPayload,
  LeaveApplication,
  LeaveDayType,
  LeaveListParams,
  LeavePreview,
  VisitApplication,
  VisitListParams,
} from "../types";
import { leaveKeys } from "./keys";

export interface DecisionPayload {
  id: string;
  status: "APPROVED" | "REJECTED";
  remarks?: string;
}

/** Approving leave/visits rewrites attendance flags (L / V), so attendance views refresh too. */
function useInvalidateAfterDecision() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: leaveKeys.all });
    qc.invalidateQueries({ queryKey: attendanceKeys.records() });
  };
}

// ── Leave applications ──

export function useLeaveApplications(params: LeaveListParams) {
  return useQuery({
    queryKey: leaveKeys.applicationList(params),
    queryFn: () => api.get<LeaveApplication[]>("/leaves", { ...params }),
    placeholderData: keepPreviousData,
  });
}

/** Total count only (dashboard tiles). */
export function useLeaveCount(params: Omit<LeaveListParams, "page" | "limit">) {
  return useQuery({
    queryKey: leaveKeys.applicationList({ ...params, limit: 1 }),
    queryFn: () => api.get<LeaveApplication[]>("/leaves", { ...params, limit: 1 }),
    select: (res) => res.meta?.total ?? res.data.length,
  });
}

export interface PreviewParams {
  employeeId: string;
  leaveTypeId: string;
  fromDate: string;
  toDate: string;
  dayType?: LeaveDayType;
}

/** Day count + balance for a prospective application. Runs only once all fields are filled. */
export function useLeavePreview(params: Partial<PreviewParams>) {
  const ready = !!(params.employeeId && params.leaveTypeId && params.fromDate && params.toDate && params.toDate >= params.fromDate);
  return useQuery({
    queryKey: leaveKeys.preview(params),
    queryFn: async () => (await api.get<LeavePreview>("/leaves/my/preview", { ...params })).data,
    enabled: ready,
    retry: false,
  });
}

export function useApplyLeave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ApplyLeavePayload) => api.post<LeaveApplication>("/leaves", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: leaveKeys.all }),
  });
}

export function useDecideLeave() {
  const invalidate = useInvalidateAfterDecision();
  return useMutation({
    mutationFn: ({ id, ...body }: DecisionPayload) => api.patch<unknown>(`/leaves/${id}`, body),
    onSuccess: invalidate,
  });
}

// ── Visit applications ──

export function useVisitApplications(params: VisitListParams) {
  return useQuery({
    queryKey: leaveKeys.visitList(params),
    queryFn: () => api.get<VisitApplication[]>("/visit-applications", { ...params }),
    placeholderData: keepPreviousData,
  });
}

export function useApplyVisit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ApplyVisitPayload) => api.post<VisitApplication>("/visit-applications", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: leaveKeys.visits() }),
  });
}

export function useDecideVisit() {
  const invalidate = useInvalidateAfterDecision();
  return useMutation({
    mutationFn: ({ id, ...body }: DecisionPayload) => api.patch<unknown>(`/visit-applications/${id}`, body),
    onSuccess: invalidate,
  });
}
