import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { AttendanceHistoryReport } from "@/features/attendance/components/reports/daily-reports";

const HREF = "/attendance/reports/attendance-history";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <AttendanceHistoryReport />
    </NavPage>
  );
}
