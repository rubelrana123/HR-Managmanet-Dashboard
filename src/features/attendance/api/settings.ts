"use client";

import { useMutation, useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type {
  AttendanceConfiguration,
  AttendancePolicy,
  Holiday,
  HolidayPayload,
  Hotspot,
  HotspotPayload,
  PolicyMapping,
  PolicyPayload,
} from "../types";
import { attendanceKeys } from "./keys";

/**
 * Mutation that refreshes `key` on success. Settings changes don't recompute past days by themselves —
 * the user runs "Recalculate" on Daily Attendance for that (backend `/attendance/process`).
 */
function useSettingsMutation<TVars>(key: QueryKey, fn: (vars: TVars) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key });
    },
  });
}

// ── Policies ──

export function usePolicies() {
  return useQuery({
    queryKey: attendanceKeys.policies(),
    queryFn: async () => (await api.get<AttendancePolicy[]>("/attendance-policies")).data,
  });
}

export function useSavePolicy() {
  return useSettingsMutation(attendanceKeys.policies(), ({ id, ...payload }: PolicyPayload & { id?: string }) =>
    id ? api.patch(`/attendance-policies/${id}`, payload) : api.post("/attendance-policies", payload),
  );
}

export function useDeletePolicy() {
  return useSettingsMutation(attendanceKeys.policies(), (id: string) => api.delete(`/attendance-policies/${id}`));
}

// ── Policy mappings ──

export interface MappingPayload {
  policyId: string;
  effectiveDate: string;
  branchId?: string;
  departmentId?: string;
  employeeId?: string;
}

export function usePolicyMappings() {
  return useQuery({
    queryKey: attendanceKeys.mappings(),
    queryFn: async () => (await api.get<PolicyMapping[]>("/attendance-policy-mappings")).data,
  });
}

export function useCreateMapping() {
  return useSettingsMutation(attendanceKeys.settings(), (payload: MappingPayload) =>
    api.post("/attendance-policy-mappings", payload),
  );
}

export function useDeleteMapping() {
  return useSettingsMutation(attendanceKeys.settings(), (id: string) => api.delete(`/attendance-policy-mappings/${id}`));
}

// ── Holidays ──

export function useHolidays(year: number) {
  return useQuery({
    queryKey: attendanceKeys.holidays(year),
    queryFn: async () => (await api.get<Holiday[]>("/holidays", { year })).data,
  });
}

export function useSaveHoliday() {
  return useSettingsMutation([...attendanceKeys.settings(), "holidays"], ({ id, ...payload }: HolidayPayload & { id?: string }) =>
    id ? api.patch(`/holidays/${id}`, payload) : api.post("/holidays", payload),
  );
}

export function useDeleteHoliday() {
  return useSettingsMutation([...attendanceKeys.settings(), "holidays"], (id: string) => api.delete(`/holidays/${id}`));
}

// ── Hotspots ──

export function useHotspots() {
  return useQuery({
    queryKey: attendanceKeys.hotspots(),
    queryFn: async () => (await api.get<Hotspot[]>("/hotspots")).data,
  });
}

export function useSaveHotspot() {
  return useSettingsMutation(attendanceKeys.hotspots(), ({ id, ...payload }: HotspotPayload & { id?: string }) =>
    id ? api.patch(`/hotspots/${id}`, payload) : api.post("/hotspots", payload),
  );
}

export function useDeleteHotspot() {
  return useSettingsMutation(attendanceKeys.hotspots(), (id: string) => api.delete(`/hotspots/${id}`));
}

// ── Configuration ──

export function useAttendanceConfiguration() {
  return useQuery({
    queryKey: attendanceKeys.configuration(),
    queryFn: async () => (await api.get<AttendanceConfiguration>("/attendance/configuration")).data,
  });
}

export function useUpdateConfiguration() {
  return useSettingsMutation(
    attendanceKeys.configuration(),
    (payload: Omit<AttendanceConfiguration, "id">) => api.patch("/attendance/configuration", payload),
  );
}
