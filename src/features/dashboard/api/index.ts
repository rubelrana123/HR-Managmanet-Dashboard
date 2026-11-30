"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardMock } from "@/mocks/dashboard";
import type { DashboardData } from "../types";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  summary: () => [...dashboardKeys.all, "summary"] as const,
};

/**
 * TODO(backend): replace with `api.get<DashboardData>("/dashboard/summary")` once the endpoint exists.
 * Components only depend on this function's return type, so the swap is local to this file.
 */
async function getDashboardSummary(): Promise<DashboardData> {
  return dashboardMock;
}

export function useDashboardSummary() {
  return useQuery({ queryKey: dashboardKeys.summary(), queryFn: getDashboardSummary });
}
