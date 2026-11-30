import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { DeletionsPage } from "@/features/attendance/components/requests/deletions-page";

const HREF = "/attendance/operation/attendance-deletion";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <DeletionsPage />
    </NavPage>
  );
}
