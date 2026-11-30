import { cn } from "@/lib/utils";
import type { KpiDefinition } from "../config/kpis";

const toneClasses = {
  blue: "bg-primary-25 text-primary",
  orange: "bg-accent-orange-25 text-accent-orange",
} as const;

const currency = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function KpiCard({ def, value }: { def: KpiDefinition; value: number | undefined }) {
  const Icon = def.icon;
  const display = value === undefined ? "—" : def.format === "currency" ? `৳ ${currency.format(value)}` : value;

  return (
    <div className="flex h-[100px] items-center gap-4 rounded-lg bg-surface p-5 transition-shadow hover:shadow-card-hover">
      <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", toneClasses[def.tone])}>
        <Icon className="size-6" strokeWidth={1.5} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-base font-medium text-ink-muted">{def.label}</p>
        <p className="text-2xl font-semibold leading-8 text-ink">{display}</p>
      </div>
    </div>
  );
}

export function KpiCardSkeleton() {
  return <div className="h-[100px] animate-pulse rounded-lg bg-surface" />;
}
