import {
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Cake,
  Coffee,
  FileClock,
  FileText,
  HandCoins,
  ImageUp,
  MapPin,
  MapPinned,
  Navigation,
  Package,
  Receipt,
  RefreshCcw,
  Timer,
  UserCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { KpiKey } from "../types";

export type KpiTone = "blue" | "orange";

export interface KpiDefinition {
  key: KpiKey;
  label: string;
  icon: LucideIcon;
  /** blue = people/time, orange = requests/approvals */
  tone: KpiTone;
  format?: "number" | "currency";
  href?: string;
}

export const kpis: KpiDefinition[] = [
  { key: "onLeaveToday", label: "On leave today", icon: CalendarX, tone: "blue" },
  { key: "onLeaveTomorrow", label: "On leave tomorrow", icon: CalendarClock, tone: "blue" },
  { key: "pendingLeave", label: "Pending Leave Application", icon: FileClock, tone: "orange" },
  { key: "pendingBreakRecon", label: "Pending Break Time Recon.", icon: Coffee, tone: "orange" },
  { key: "upcomingBirthdays", label: "Upcoming Birthdays", icon: Cake, tone: "blue" },
  { key: "pendingAttendanceApproval", label: "Pending Attendance Approval", icon: UserCheck, tone: "orange" },
  { key: "monthlyClaim", label: "Monthly Claim Amount", icon: Receipt, tone: "blue", format: "currency" },
  { key: "monthlyDisburse", label: "Monthly Disburse Amount", icon: Wallet, tone: "blue", format: "currency" },
  { key: "pendingAttendanceRecon", label: "Pending Attendance Recon.", icon: RefreshCcw, tone: "orange" },
  { key: "onVisitToday", label: "On visit today", icon: MapPin, tone: "blue" },
  { key: "onVisitTomorrow", label: "On visit tomorrow", icon: MapPinned, tone: "blue" },
  { key: "pendingVisit", label: "Pending Visit Application", icon: Navigation, tone: "orange" },
  { key: "onBreakNow", label: "On Break Now", icon: Timer, tone: "blue" },
  { key: "statusToBeEffective", label: "Status To Be Effective", icon: CalendarCheck, tone: "blue" },
  { key: "pendingAdvanceSalary", label: "Pending Advance Salary", icon: HandCoins, tone: "orange" },
  { key: "pendingProfileImage", label: "Pending Profile Image", icon: ImageUp, tone: "orange" },
  { key: "pendingAssetRequisition", label: "Pending Asset Requisition", icon: Package, tone: "orange" },
  { key: "pendingDocumentRequest", label: "Pending Document Request", icon: FileText, tone: "orange" },
];
