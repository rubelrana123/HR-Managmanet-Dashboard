import type { DashboardData } from "@/features/dashboard/types";

/** Placeholder data until the backend exposes a dashboard summary endpoint. */

const days = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14"];

export const dashboardMock: DashboardData = {
  kpis: {
    onLeaveToday: 3,
    onLeaveTomorrow: 2,
    pendingLeave: 5,
    pendingBreakRecon: 0,
    upcomingBirthdays: 4,
    pendingAttendanceApproval: 7,
    monthlyClaim: 12500,
    monthlyDisburse: 8200,
    pendingAttendanceRecon: 2,
    onVisitToday: 1,
    onVisitTomorrow: 0,
    pendingVisit: 1,
    onBreakNow: 6,
    statusToBeEffective: 0,
    pendingAdvanceSalary: 1,
    pendingProfileImage: 3,
    pendingAssetRequisition: 0,
    pendingDocumentRequest: 2,
  },
  quickView: [
    { id: "1", name: "Karim Hossain", branch: "Head Office", inTime: "09:02", outTime: "18:10", status: "Present" },
    { id: "2", name: "Nusrat Jahan", branch: "Head Office", inTime: "09:41", outTime: null, status: "Delay" },
    { id: "3", name: "Rafiq Ahmed", branch: "Chattogram", inTime: null, outTime: null, status: "Absent" },
    { id: "4", name: "Sadia Islam", branch: "Head Office", inTime: null, outTime: null, status: "Leave" },
    { id: "5", name: "Tanvir Rahman", branch: "Sylhet", inTime: "10:15", outTime: null, status: "Visit" },
    { id: "6", name: "Farhana Akter", branch: "Head Office", inTime: "08:55", outTime: "17:58", status: "Present" },
    { id: "7", name: "Mahmud Hasan", branch: "Chattogram", inTime: "09:00", outTime: "18:02", status: "Present" },
  ],
  attendanceSummary: days.map((day, i) => {
    const weekend = i % 7 === 4 || i % 7 === 5;
    return weekend
      ? { day, Present: 0, Absent: 0, Delay: 0, Leave: 0, Visit: 0, Weekend: 24 }
      : { day, Present: 16 + (i % 4), Absent: i % 3, Delay: 2 + (i % 2), Leave: 1 + (i % 2), Visit: i % 2, Weekend: 0 };
  }),
  leaveBalance: [
    { id: "1", name: "Karim Hossain", branch: "Head Office", leaveType: "Casual", total: 10, availed: 3, remaining: 7 },
    { id: "2", name: "Nusrat Jahan", branch: "Head Office", leaveType: "Sick", total: 14, availed: 2, remaining: 12 },
    { id: "3", name: "Rafiq Ahmed", branch: "Chattogram", leaveType: "Annual", total: 18, availed: 9, remaining: 9 },
    { id: "4", name: "Sadia Islam", branch: "Head Office", leaveType: "Casual", total: 10, availed: 6, remaining: 4 },
    { id: "5", name: "Tanvir Rahman", branch: "Sylhet", leaveType: "Annual", total: 18, availed: 1, remaining: 17 },
  ],
  leaveCalendar: [
    { date: "2026-11-03", onLeave: 2 },
    { date: "2026-11-10", onLeave: 1 },
    { date: "2026-11-17", onLeave: 3 },
    { date: "2026-11-24", onLeave: 1 },
    { date: "2026-11-28", onLeave: 3 },
  ],
  claims: [],
  notices: [
    { id: "1", title: "Office will remain closed on Victory Day", date: "2026-12-10" },
    { id: "2", title: "Annual performance review schedule published", date: "2026-11-20" },
    { id: "3", title: "Updated leave policy effective from December", date: "2026-11-12" },
  ],
  attendanceMissed: [
    { id: "1", name: "Rafiq Ahmed", branch: "Chattogram", date: "2026-11-27" },
    { id: "2", name: "Nusrat Jahan", branch: "Head Office", date: "2026-11-26" },
  ],
  taskStatus: { Pending: 4, "In Progress": 6, Completed: 12 },
};
