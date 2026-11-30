import { NavPage, navMetadata } from "@/components/layout/nav-page";
import { MappingsPage } from "@/features/attendance/components/settings/mappings-page";

const HREF = "/attendance/settings/policy-mapping";
export const metadata = navMetadata(HREF);

export default function Page() {
  return (
    <NavPage href={HREF}>
      <MappingsPage />
    </NavPage>
  );
}
