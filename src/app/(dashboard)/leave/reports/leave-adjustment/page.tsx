import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { LeaveAdjustmentReport } from "@/features/leave/components/reports/leave-reports";

const HREF = "/leave/reports/leave-adjustment";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <LeaveAdjustmentReport />
    </NavPage>
  );
}
