import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { LeaveDashboard } from "@/features/leave/components/dashboard/leave-dashboard";

const HREF = "/leave/dashboard";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <LeaveDashboard />
    </NavPage>
  );
}
