import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { PunchApprovalsPage } from "@/features/attendance/components/requests/punch-approvals-page";

const HREF = "/attendance/operation/attendance-approval";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <PunchApprovalsPage />
    </NavPage>
  );
}
