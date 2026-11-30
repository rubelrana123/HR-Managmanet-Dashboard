import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { OvertimeReport } from "@/features/attendance/components/reports/derived-reports";

const HREF = "/attendance/reports/overtime";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <OvertimeReport />
    </NavPage>
  );
}
