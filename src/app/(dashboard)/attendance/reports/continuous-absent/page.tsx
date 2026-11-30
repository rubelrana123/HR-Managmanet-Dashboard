import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { ContinuousAbsentReport } from "@/features/attendance/components/reports/derived-reports";

const HREF = "/attendance/reports/continuous-absent";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <ContinuousAbsentReport />
    </NavPage>
  );
}
