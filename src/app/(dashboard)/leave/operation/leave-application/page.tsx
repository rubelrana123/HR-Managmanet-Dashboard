import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { LeaveApplicationsPage } from "@/features/leave/components/applications/leave-applications-page";

const HREF = "/leave/operation/leave-application";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <LeaveApplicationsPage />
    </NavPage>
  );
}
