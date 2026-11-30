import type { PaginationParams } from "@/types/api";
import type { EmployeeBrief, RequestStatus } from "@/types/common";

export type { EmployeeBrief, RequestStatus };

export type LeaveDayType = "FULL" | "FIRST_HALF" | "SECOND_HALF";

export interface LeaveType {
  id: string;
  name: string;
  code: string;
  yearlyDays: number;
  isUnpaid: boolean;
  isHalfDayAllowed: boolean;
  isActive: boolean;
  companyId: string;
}

export type LeaveTypeBrief = Pick<LeaveType, "id" | "name" | "code" | "isUnpaid">;

export interface LeaveApplication {
  id: string;
  fromDate: string;
  toDate: string;
  dayType: LeaveDayType;
  dayCount: number;
  reason: string;
  status: RequestStatus;
  actionRemarks: string | null;
  actionAt: string | null;
  createdAt: string;
  employeeId: string;
  employee: EmployeeBrief;
  leaveType: LeaveTypeBrief;
}

export interface LeaveBalance {
  leaveType: LeaveTypeBrief & { isActive: boolean; isHalfDayAllowed: boolean };
  year: number;
  entitled: number;
  carried: number;
  adjusted: number;
  total: number;
  taken: number;
  pending: number;
  /** null for unpaid types (no limit) */
  remaining: number | null;
}

export interface LeavePreview {
  fromDate: string;
  toDate: string;
  dayType: LeaveDayType;
  dayCount: number;
  days: { date: string; counted: boolean; reason: string | null }[];
  balance: LeaveBalance;
}

export interface VisitApplication {
  id: string;
  serialNo: number;
  fromDate: string;
  toDate: string;
  dayCount: number;
  clientName: string;
  purpose: string;
  status: RequestStatus;
  actionRemarks: string | null;
  createdAt: string;
  employee: EmployeeBrief;
}

// ── Payloads / params ──

export interface ApplyLeavePayload {
  employeeId: string;
  leaveTypeId: string;
  fromDate: string;
  toDate: string;
  dayType?: LeaveDayType;
  reason: string;
}

export interface ApplyVisitPayload {
  employeeId: string;
  fromDate: string;
  toDate: string;
  clientName: string;
  purpose: string;
}

export interface BalancePayload {
  employeeId: string;
  leaveTypeId: string;
  year: number;
  entitled: number | null;
  carried: number;
  adjusted: number;
  remarks?: string;
}

export type LeaveTypePayload = Omit<LeaveType, "id" | "companyId">;

export interface LeaveListParams extends PaginationParams {
  status?: RequestStatus;
  employeeId?: string;
  leaveTypeId?: string;
  fromDate?: string;
  toDate?: string;
}

export interface VisitListParams extends PaginationParams {
  status?: RequestStatus;
  employeeId?: string;
}

// ── Reports ──

export interface BalanceReportRow {
  employee: EmployeeBrief;
  jobStatus: string;
  balances: (Omit<LeaveBalance, "year" | "leaveType"> & { leaveType: LeaveTypeBrief & { isActive: boolean } })[];
}

export interface LeaveReportRow extends LeaveApplication {
  actionByName: string | null;
}

export interface VisitReportRow extends VisitApplication {
  actionByName: string | null;
  actionAt: string | null;
}

export interface AdjustmentReportRow {
  id: string;
  year: number;
  entitled: number | null;
  carried: number;
  adjusted: number;
  remarks: string | null;
  updatedAt: string;
  employee: EmployeeBrief;
  leaveType: LeaveTypeBrief & { yearlyDays: number };
}
