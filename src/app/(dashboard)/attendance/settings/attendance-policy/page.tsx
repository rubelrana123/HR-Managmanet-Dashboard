import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { PoliciesPage } from "@/features/attendance/components/settings/policies-page";

const HREF = "/attendance/settings/attendance-policy";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <PoliciesPage />
    </NavPage>
  );
}
