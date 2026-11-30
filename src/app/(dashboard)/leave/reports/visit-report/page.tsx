import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { VisitReport } from "@/features/leave/components/reports/leave-reports";

const HREF = "/leave/reports/visit-report";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <VisitReport />
    </NavPage>
  );
}
