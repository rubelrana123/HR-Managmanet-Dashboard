import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { PolicyAssignmentReport } from "@/features/attendance/components/reports/derived-reports";

const HREF = "/attendance/reports/attendance-policy-mapping";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <PolicyAssignmentReport />
    </NavPage>
  );
}
