import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { AttendanceAnalysisReport } from "@/features/attendance/components/reports/summary-reports";

const HREF = "/attendance/reports/employee-attendance-analysis";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <AttendanceAnalysisReport />
    </NavPage>
  );
}
