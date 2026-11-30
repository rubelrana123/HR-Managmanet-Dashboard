import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { MonthlySummaryReport } from "@/features/attendance/components/reports/summary-reports";

const HREF = "/attendance/reports/monthly-attendance-summary";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <MonthlySummaryReport />
    </NavPage>
  );
}
