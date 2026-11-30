import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { HolidaysPage } from "@/features/attendance/components/settings/holidays-page";

const HREF = "/attendance/settings/holiday-setup";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <HolidaysPage />
    </NavPage>
  );
}
