import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { DailyAttendancePage } from "@/features/attendance/components/daily/daily-attendance-page";

const HREF = "/attendance/operation/daily-attendance";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <DailyAttendancePage />
    </NavPage>
  );
}
