import type { Metadata } from "next";
import type { ReactNode } from "react";
import { findNavTrail } from "@/config/nav";
import { PageHeader } from "./page-header";

/** Page shell whose title + breadcrumb come from the nav tree entry for `href`. */
export function NavPage({ href, children }: { href: string; children: ReactNode }) {
  const trail = findNavTrail(href) ?? [href];
  return (
    <div className="px-4 py-6 lg:px-6">
      <PageHeader title={trail.at(-1)!} trail={trail} />
      {children}
    </div>
  );
}

export function navMetadata(href: string): Metadata {
  return { title: findNavTrail(href)?.at(-1) ?? "RootTop HR" };
}
