import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { AttendanceDashboard } from "@/features/attendance/components/dashboard/attendance-dashboard";

const HREF = "/attendance/dashboard";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <AttendanceDashboard />
    </NavPage>
  );
}
