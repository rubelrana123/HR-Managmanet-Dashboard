import type { AttendanceStatus, TaskStatus } from "@/components/ui";

export type KpiKey =
  | "onLeaveToday"
  | "onLeaveTomorrow"
  | "pendingLeave"
  | "pendingBreakRecon"
  | "upcomingBirthdays"
  | "pendingAttendanceApproval"
  | "monthlyClaim"
  | "monthlyDisburse"
  | "pendingAttendanceRecon"
  | "onVisitToday"
  | "onVisitTomorrow"
  | "pendingVisit"
  | "onBreakNow"
  | "statusToBeEffective"
  | "pendingAdvanceSalary"
  | "pendingProfileImage"
  | "pendingAssetRequisition"
  | "pendingDocumentRequest";

export interface QuickViewRow {
  id: string;
  name: string;
  branch: string;
  inTime: string | null;
  outTime: string | null;
  status: AttendanceStatus;
}

export interface AttendanceSummaryPoint {
  day: string;
  Present: number;
  Absent: number;
  Delay: number;
  Leave: number;
  Visit: number;
  Weekend: number;
}

export interface LeaveBalanceRow {
  id: string;
  name: string;
  branch: string;
  leaveType: string;
  total: number;
  availed: number;
  remaining: number;
}

export interface Notice {
  id: string;
  title: string;
  date: string;
}

export interface MissedAttendance {
  id: string;
  name: string;
  branch: string;
  date: string;
}

export interface LeaveCalendarDay {
  date: string; // YYYY-MM-DD
  onLeave: number;
}

export interface DashboardData {
  kpis: Record<KpiKey, number>;
  quickView: QuickViewRow[];
  attendanceSummary: AttendanceSummaryPoint[];
  leaveBalance: LeaveBalanceRow[];
  leaveCalendar: LeaveCalendarDay[];
  claims: { category: string; amount: number }[];
  notices: Notice[];
  attendanceMissed: MissedAttendance[];
  taskStatus: Record<TaskStatus, number>;
}
