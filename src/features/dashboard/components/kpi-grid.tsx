import { kpis } from "../config/kpis";
import type { DashboardData } from "../types";
import { KpiCard, KpiCardSkeleton } from "./kpi-card";

export function KpiGrid({ data }: { data?: DashboardData["kpis"] }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {kpis.map((def) => (data ? <KpiCard key={def.key} def={def} value={data[def.key]} /> : <KpiCardSkeleton key={def.key} />))}
    </div>
  );
}
