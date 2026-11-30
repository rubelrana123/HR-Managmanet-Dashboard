import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { ApproverHistoryReport } from "@/features/leave/components/reports/leave-reports";

const HREF = "/leave/reports/leave-approver-history";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <ApproverHistoryReport />
    </NavPage>
  );
}
