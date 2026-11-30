import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { HotspotsPage } from "@/features/attendance/components/settings/hotspots-page";

const HREF = "/attendance/settings/hotspot";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <HotspotsPage />
    </NavPage>
  );
}
