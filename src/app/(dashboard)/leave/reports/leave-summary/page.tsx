import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { LeaveSummaryReport } from "@/features/leave/components/reports/leave-reports";

const HREF = "/leave/reports/leave-summary";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <LeaveSummaryReport />
    </NavPage>
  );
}
