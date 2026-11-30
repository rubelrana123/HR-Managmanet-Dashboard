import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { ExtraWorkDaysReport } from "@/features/attendance/components/reports/daily-reports";

const HREF = "/attendance/reports/extra-work-days";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <ExtraWorkDaysReport />
    </NavPage>
  );
}
