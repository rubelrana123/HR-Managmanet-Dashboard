import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { LeaveTypesPage } from "@/features/leave/components/settings/leave-types-page";

const HREF = "/leave/settings/leave-type";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <LeaveTypesPage />
    </NavPage>
  );
}
