"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { ApprovalParams, Punch, Reconciliation, ReconciliationParams } from "../types";
import { attendanceKeys } from "./keys";

export interface DecisionPayload {
  id: string;
  status: "APPROVED" | "REJECTED";
  remarks?: string;
}

// ── Remote punch approvals ──

export function usePunchApprovals(params: ApprovalParams) {
  return useQuery({
    queryKey: attendanceKeys.approvals(params),
    queryFn: () => api.get<Punch[]>("/attendance/approvals", { ...params }),
    placeholderData: keepPreviousData,
  });
}

export function useDecidePunch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: DecisionPayload) => api.patch<unknown>(`/attendance/approvals/${id}`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...attendanceKeys.all, "approvals"] });
      qc.invalidateQueries({ queryKey: attendanceKeys.records() });
    },
  });
}

// ── Reconciliation requests ──

export function useReconciliations(params: ReconciliationParams) {
  return useQuery({
    queryKey: attendanceKeys.reconciliations(params),
    queryFn: () => api.get<Reconciliation[]>("/attendance-reconciliations", { ...params }),
    placeholderData: keepPreviousData,
  });
}

export function useDecideReconciliation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: DecisionPayload) => api.patch<unknown>(`/attendance-reconciliations/${id}`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...attendanceKeys.all, "reconciliations"] });
      qc.invalidateQueries({ queryKey: attendanceKeys.records() });
    },
  });
}
