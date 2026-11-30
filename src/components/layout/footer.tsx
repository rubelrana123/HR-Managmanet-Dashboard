import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="px-4 py-6 text-center text-xs text-ink-muted">
      © {new Date().getFullYear()} {siteConfig.name}. {siteConfig.supportLine}
    </footer>
  );
}
