import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { JobCardReport } from "@/features/attendance/components/reports/job-card-report";

const HREF = "/attendance/reports/employee-job-card";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <JobCardReport />
    </NavPage>
  );
}
