import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { MultipleCheckInOutReport } from "@/features/attendance/components/reports/derived-reports";

const HREF = "/attendance/reports/multiple-check-in-out";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <MultipleCheckInOutReport />
    </NavPage>
  );
}
