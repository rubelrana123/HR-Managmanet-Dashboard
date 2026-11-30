"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { BalancePayload, LeaveBalance, LeaveType, LeaveTypePayload } from "../types";
import { leaveKeys } from "./keys";

// ── Balances ──

export function useEmployeeBalances(employeeId: string | undefined, year: number) {
  return useQuery({
    queryKey: leaveKeys.employeeBalances(employeeId ?? "", year),
    queryFn: async () => (await api.get<LeaveBalance[]>("/leaves/balances", { employeeId, year })).data,
    enabled: !!employeeId,
  });
}

export function useSaveBalance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BalancePayload) => api.put<unknown>("/leaves/balances", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: leaveKeys.balances() }),
  });
}

// ── Leave types ──

export function useLeaveTypes() {
  return useQuery({
    queryKey: leaveKeys.types(),
    queryFn: async () => (await api.get<LeaveType[]>("/leave-types", { includeInactive: true })).data,
  });
}

export function useSaveLeaveType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: LeaveTypePayload & { id?: string }) =>
      id ? api.patch<LeaveType>(`/leave-types/${id}`, payload) : api.post<LeaveType>("/leave-types", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: leaveKeys.all }),
  });
}

export function useDeleteLeaveType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<unknown>(`/leave-types/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: leaveKeys.all }),
  });
}
