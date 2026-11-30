import Link from "next/link";
import { siteConfig } from "@/config/site";

/** Text wordmark until the RootTop logo file is added (the design system has no logo asset yet). */
export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label={`${siteConfig.name} home`}>
      <span className="flex size-9 items-center justify-center rounded-sm bg-primary text-sm font-bold text-white">RT</span>
      <span className="hidden text-lg font-bold text-ink sm:inline">
        RootTop <span className="text-primary">HR</span>
      </span>
    </Link>
  );
}
