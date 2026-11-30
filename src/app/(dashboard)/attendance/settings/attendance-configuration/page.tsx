import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { ConfigurationPage } from "@/features/attendance/components/settings/configuration-page";

const HREF = "/attendance/settings/attendance-configuration";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <ConfigurationPage />
    </NavPage>
  );
}
