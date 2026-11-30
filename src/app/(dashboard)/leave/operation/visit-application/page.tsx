import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { VisitApplicationsPage } from "@/features/leave/components/visits/visit-applications-page";

const HREF = "/leave/operation/visit-application";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <VisitApplicationsPage />
    </NavPage>
  );
}
