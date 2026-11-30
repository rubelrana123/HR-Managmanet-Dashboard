import type { LeaveListParams, VisitListParams } from "../types";

export const leaveKeys = {
  all: ["leave"] as const,
  applications: () => [...leaveKeys.all, "applications"] as const,
  applicationList: (p: LeaveListParams) => [...leaveKeys.applications(), p] as const,
  visits: () => [...leaveKeys.all, "visits"] as const,
  visitList: (p: VisitListParams) => [...leaveKeys.visits(), p] as const,
  balances: () => [...leaveKeys.all, "balances"] as const,
  employeeBalances: (employeeId: string, year: number) => [...leaveKeys.balances(), employeeId, year] as const,
  preview: (p: object) => [...leaveKeys.all, "preview", p] as const,
  types: () => [...leaveKeys.all, "types"] as const,
};
