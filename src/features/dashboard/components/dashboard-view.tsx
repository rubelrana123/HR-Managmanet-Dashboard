"use client";

import { useSession } from "@/features/auth";
import { useDashboardSummary } from "../api";
import { AttendanceSummaryChart } from "./attendance-summary-chart";
import { KpiGrid } from "./kpi-grid";
import { LeaveBalanceTable } from "./leave-balance-table";
import { LeaveCalendar } from "./leave-calendar";
import { QuickViewTable } from "./quick-view-table";
import { AttendanceMissedList, ClaimAmountCard, NoticeList } from "./side-panels";
import { TaskStatusDonut } from "./task-status-donut";
import { WelcomeBanner } from "./welcome-banner";

export function DashboardView() {
  const { data } = useDashboardSummary();
  const { data: user } = useSession();

  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  return (
    <>
      <WelcomeBanner name={user?.name?.split(" ")[0] ?? "Admin"} />
      <div className="relative -mt-[60px] space-y-5 px-4 lg:px-6">
        <KpiGrid data={data?.kpis} />

        {data && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="space-y-5 xl:col-span-8">
              <QuickViewTable rows={data.quickView} />
              <AttendanceSummaryChart data={data.attendanceSummary} from={monthStart} to={today} />
              <LeaveBalanceTable rows={data.leaveBalance} />
              <LeaveCalendar days={data.leaveCalendar} today={today} />
            </div>
            <div className="space-y-5 xl:col-span-4">
              <ClaimAmountCard claims={data.claims} />
              <NoticeList notices={data.notices} />
              <AttendanceMissedList rows={data.attendanceMissed} />
              <TaskStatusDonut data={data.taskStatus} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
