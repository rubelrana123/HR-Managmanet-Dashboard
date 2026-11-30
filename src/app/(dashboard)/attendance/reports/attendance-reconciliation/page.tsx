import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { ReconciliationsPage } from "@/features/attendance/components/requests/reconciliations-page";

const HREF = "/attendance/reports/attendance-reconciliation";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <ReconciliationsPage />
    </NavPage>
  );
}
