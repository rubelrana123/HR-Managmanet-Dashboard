"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type {
  AttendanceDeletion,
  AttendanceSummary,
  DailyAttendance,
  DailyAttendanceDetail,
  DailyAttendanceParams,
  DateRangeParams,
  TodayBoard,
} from "../types";
import { attendanceKeys } from "./keys";

// ── Queries ──

export function useTodayBoard(params: { branchId?: string; departmentId?: string } = {}) {
  return useQuery({
    queryKey: attendanceKeys.today(params),
    queryFn: async () => (await api.get<TodayBoard>("/attendance/today", { ...params })).data,
    refetchInterval: 60_000, // live board
  });
}

export function useAttendanceSummary(params: DateRangeParams) {
  return useQuery({
    queryKey: attendanceKeys.summary(params),
    queryFn: async () => (await api.get<AttendanceSummary>("/attendance/summary", { ...params })).data,
  });
}

export function useMissedAttendance(params: DateRangeParams) {
  return useQuery({
    queryKey: attendanceKeys.missed(params),
    queryFn: async () => (await api.get<DailyAttendance[]>("/attendance/missed", { ...params })).data,
  });
}

export function useDailyAttendance(params: DailyAttendanceParams) {
  return useQuery({
    queryKey: attendanceKeys.daily(params),
    queryFn: () => api.get<DailyAttendance[]>("/attendance/daily", { ...params }),
    placeholderData: keepPreviousData,
  });
}

export function useDailyAttendanceDetail(id: string | null) {
  return useQuery({
    queryKey: attendanceKeys.dailyDetail(id ?? ""),
    queryFn: async () => (await api.get<DailyAttendanceDetail>(`/attendance/daily/${id}`)).data,
    enabled: !!id,
  });
}

export function useAttendanceDeletions(params: DateRangeParams) {
  return useQuery({
    queryKey: attendanceKeys.deletions(params),
    queryFn: async () => (await api.get<AttendanceDeletion[]>("/attendance/deletions", { ...params })).data,
  });
}

// ── Mutations ──

export interface ManualEntryPayload {
  employeeId: string;
  attendanceDate: string;
  inTime?: string;
  outTime?: string;
  remarks?: string;
}

export interface EditTimesPayload {
  inTime?: string;
  outTime?: string;
  remarks?: string;
}

export interface ProcessPayload {
  fromDate: string;
  toDate: string;
  branchId?: string;
  departmentId?: string;
}

/** Any change to records also affects today's board, summary and missed lists. */
function useInvalidateRecords() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: attendanceKeys.records() });
}

export function useCreateDailyAttendance() {
  const invalidate = useInvalidateRecords();
  return useMutation({
    mutationFn: (payload: ManualEntryPayload) => api.post<DailyAttendance>("/attendance/daily", payload),
    onSuccess: invalidate,
  });
}

export function useUpdateDailyAttendance() {
  const invalidate = useInvalidateRecords();
  return useMutation({
    mutationFn: ({ id, ...payload }: EditTimesPayload & { id: string }) =>
      api.patch<DailyAttendance>(`/attendance/daily/${id}`, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteDailyAttendance() {
  const invalidate = useInvalidateRecords();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => api.delete<unknown>(`/attendance/daily/${id}`, { reason }),
    onSuccess: invalidate,
  });
}

export function useProcessAttendance() {
  const invalidate = useInvalidateRecords();
  return useMutation({
    mutationFn: (payload: ProcessPayload) =>
      api.post<{ employees: number; recordsProcessed: number; fromDate: string; toDate: string }>(
        "/attendance/process",
        payload,
      ),
    onSuccess: invalidate,
  });
}
