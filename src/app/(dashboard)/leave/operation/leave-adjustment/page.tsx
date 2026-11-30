import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { LeaveAdjustmentPage } from "@/features/leave/components/balances/leave-balance-page";

const HREF = "/leave/operation/leave-adjustment";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <LeaveAdjustmentPage />
    </NavPage>
  );
}
