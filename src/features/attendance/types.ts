import type { PaginationParams } from "@/types/api";
import type { EmployeeBrief, Named, RequestStatus } from "@/types/common";

export type { EmployeeBrief, RequestStatus };

export type AttendanceFlag = "P" | "D" | "E" | "A" | "L" | "LFH" | "LSH" | "HL" | "V" | "H" | "W";
export type PunchType = "IN" | "OUT";
export type PunchSource = "APP" | "DEVICE" | "UPLOAD" | "MANUAL";
export type PunchStatus = "PENDING" | "APPROVED" | "REJECTED" | "DISCARDED";



export interface DailyAttendance {
  id: string;
  attendanceDate: string;
  inTime: string | null;
  outTime: string | null;
  inAddress?: string | null;
  outAddress?: string | null;
  workingMinutes: number;
  policyInTime: string | null;
  policyOutTime: string | null;
  flag: AttendanceFlag;
  lateMinutes: number;
  earlyOutMinutes: number;
  isEarlyOut: boolean;
  isMissedOut: boolean;
  isManuallyEdited: boolean;
  remarks?: string | null;
  employeeId: string;
  employee?: EmployeeBrief;
  attendancePolicy?: Named | null;
}

export interface Punch {
  id: string;
  punchTime: string;
  attendanceDate: string;
  punchType: PunchType;
  source: PunchSource;
  status: PunchStatus;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  distanceMeters: number | null;
  photoUrl: string | null;
  remarks: string | null;
  actionRemarks: string | null;
  employee?: EmployeeBrief;
  hotspot?: (Named & { latitude?: number; longitude?: number; approvalRadius?: number }) | null;
}

export interface DailyAttendanceDetail extends DailyAttendance {
  punches: Punch[];
}

export interface TodayBoard {
  date: string;
  total: number;
  flagCounts: Partial<Record<AttendanceFlag, number>>;
  data: {
    employee: EmployeeBrief;
    date: string;
    flag: AttendanceFlag;
    isProvisional: boolean;
    attendance: DailyAttendance | null;
  }[];
}

export interface AttendanceSummary {
  fromDate: string;
  toDate: string;
  data: { date: string; flags: Partial<Record<AttendanceFlag, number>> }[];
}

export interface Reconciliation {
  id: string;
  attendanceDate: string;
  requestedInTime: string | null;
  requestedOutTime: string | null;
  reason: string;
  status: RequestStatus;
  actionRemarks: string | null;
  createdAt: string;
  employee: EmployeeBrief;
}

export interface AttendanceDeletion {
  id: string;
  attendanceDate: string;
  reason: string;
  createdAt: string;
  employee: EmployeeBrief;
}

export interface AttendanceConfiguration {
  id: string;
  reconciliationDaysBack: number;
  reconciliationMaxPerMonth: number;
  maxHoursCheckInToOut: number;
  isPhotoMandatory: boolean;
}

// ── Settings ──

export interface PolicyDay {
  id: string;
  weekday: number;
  dayType: "WORKING" | "WEEKEND";
  inTime: string;
  workingHours: number;
  delayBufferMinutes: number;
  extremeDelayBufferMinutes: number;
  earlyOutTime: string | null;
  breakTimeMinutes: number;
}

export interface AttendancePolicy {
  id: string;
  name: string;
  effectiveFrom: string;
  hasDifferentInTimes: boolean;
  discardWeekendAttendance: boolean;
  isActive: boolean;
  days: PolicyDay[];
  _count?: { mappings: number };
}

export interface PolicySchedule {
  inTime: string;
  workingHours: number;
  delayBufferMinutes: number;
  extremeDelayBufferMinutes: number;
  earlyOutTime?: string;
  breakTimeMinutes: number;
  weekendDays: number[];
  days?: { weekday: number; inTime?: string; workingHours?: number }[];
}

export interface PolicyPayload {
  name: string;
  effectiveFrom: string;
  hasDifferentInTimes: boolean;
  discardWeekendAttendance: boolean;
  schedule: PolicySchedule;
}

export interface PolicyMapping {
  id: string;
  effectiveDate: string;
  policy: Named;
  branch: Named | null;
  department: Named | null;
  employee: Pick<EmployeeBrief, "id" | "employeeCode" | "firstName" | "lastName"> | null;
}

export interface Holiday {
  id: string;
  description: string;
  fromDate: string;
  toDate: string;
  numberOfDays: number;
  scopes: { id: string; branch: Named | null; department: Named | null }[];
}

export interface HolidayPayload {
  description: string;
  fromDate: string;
  toDate: string;
  scopes?: { branchId?: string; departmentId?: string }[];
}

export interface Hotspot {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string | null;
  approvalRadius: number;
  remoteAttendanceAllowed: boolean;
  approvalRequiredForOtherBranchEmployees: boolean;
  isActive: boolean;
  branchId: string;
  branch: Named & { timeZone?: string };
}

export type HotspotPayload = Omit<Hotspot, "id" | "branch" | "isActive" | "address"> & { address?: string };

// ── Query params ──

export interface DateRangeParams {
  fromDate?: string;
  toDate?: string;
}

export interface DailyAttendanceParams extends DateRangeParams, PaginationParams {
  employeeId?: string;
  branchId?: string;
  departmentId?: string;
  flag?: AttendanceFlag;
}

export interface ApprovalParams extends DateRangeParams, PaginationParams {
  status?: PunchStatus;
}

export interface ReconciliationParams extends DateRangeParams, PaginationParams {
  status?: RequestStatus;
}

// ── Reports ──

export interface DailyReportRow extends DailyAttendance {
  employee: EmployeeBrief;
  /** Minutes beyond the policy day (all worked minutes on weekend / holiday). Estimate until OT policies exist. */
  overtimeMinutes: number;
}

export interface SummaryReportRow {
  employee: EmployeeBrief;
  flagCounts: Partial<Record<AttendanceFlag, number>>;
  days: number;
  workingDays: number;
  presentDays: number;
  lateDays: number;
  leaveDays: number;
  lateMinutes: number;
  earlyOutDays: number;
  earlyOutMinutes: number;
  missedOutDays: number;
  workingMinutes: number;
  overtimeMinutes: number;
  attendancePercent: number | null;
  avgLateMinutes: number;
  avgWorkingMinutes: number;
  avgInTime: string | null;
}

export interface PolicyAssignmentRow {
  employee: EmployeeBrief;
  policy: {
    id: string;
    name: string;
    effectiveFrom: string;
    weekendDays: number[];
    today: { dayType: "WORKING" | "WEEKEND"; inTime: string; workingHours: number; delayBufferMinutes: number } | null;
  } | null;
}
