import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { AttendanceReport } from "@/features/attendance/components/reports/daily-reports";

const HREF = "/attendance/reports/attendance";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <AttendanceReport />
    </NavPage>
  );
}
