import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { MonthWiseReport } from "@/features/attendance/components/reports/month-wise-report";

const HREF = "/attendance/reports/month-wise-attendance";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <MonthWiseReport />
    </NavPage>
  );
}
