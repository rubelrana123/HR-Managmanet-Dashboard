import { Construction } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { findNavTrail } from "@/config/nav";

/**
 * Catch-all for menu pages that aren't built yet. Only paths present in the nav tree render;
 * anything else 404s. Build a real page by adding a folder at that route — it takes precedence.
 */
interface Props {
  params: Promise<{ slug: string[] }>;
}

const trailFor = (slug: string[]) => findNavTrail(`/${slug.join("/")}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trail = trailFor((await params).slug);
  return { title: trail?.at(-1) ?? "Not found" };
}

export default async function ModulePage({ params }: Props) {
  const trail = trailFor((await params).slug);
  if (!trail) notFound();

  return (
    <div className="px-4 py-6 lg:px-6">
      <PageHeader title={trail.at(-1)!} trail={trail} />
      <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-lg bg-surface p-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent-orange-25 text-accent-orange">
          <Construction className="size-7" strokeWidth={1.5} />
        </span>
        <p className="text-lg font-semibold text-ink">This page is coming soon</p>
        <p className="max-w-md text-sm text-ink-muted">{trail.join(" › ")} hasn&apos;t been built yet.</p>
      </div>
    </div>
  );
}
