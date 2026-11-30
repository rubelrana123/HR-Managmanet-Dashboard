import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { LeaveAnalysisReport } from "@/features/leave/components/reports/leave-analysis-report";

const HREF = "/leave/reports/leave-analysis";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <LeaveAnalysisReport />
    </NavPage>
  );
}
