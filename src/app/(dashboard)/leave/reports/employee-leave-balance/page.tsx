import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { EmployeeLeaveBalanceReport } from "@/features/leave/components/reports/balance-report";

const HREF = "/leave/reports/employee-leave-balance";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <EmployeeLeaveBalanceReport />
    </NavPage>
  );
}
