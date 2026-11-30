import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { PercentageRankReport } from "@/features/attendance/components/reports/summary-reports";

const HREF = "/attendance/reports/attendance-percentage-rank";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <PercentageRankReport />
    </NavPage>
  );
}
