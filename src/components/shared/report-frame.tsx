"use client";

import { FileSpreadsheet, FileText } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button, QueryState, SectionCard } from "@/components/ui";
import { useSession } from "@/features/auth";
import { exportExcel, exportPdf, type Letterhead, type ReportDocument } from "@/lib/report-export";

interface ReportFrameProps {
  title: string;
  /** Filter controls, shown in a bar under the header. */
  filters?: ReactNode;
  /** Shown above the table, e.g. totals. */
  summary?: ReactNode;
  isLoading: boolean;
  error: unknown;
  isEmpty: boolean;
  emptyMessage?: string;
  /** Builds the export document from the rows on screen. Omit to hide the export buttons. */
  exportDoc?: () => ReportDocument;
  /** Custom PDF layout for this report; replaces the standard PDF built from `exportDoc`. */
  customPdf?: (letterhead: Letterhead) => Promise<void>;
  children: ReactNode;
}

/** The logged-in user's company as a letterhead; super admin (no company) gets the product name. */
function useLetterhead(): Letterhead {
  const { data: user } = useSession();
  const c = user?.company;
  return c ? { name: c.name, address: c.address, logoUrl: c.logoUrl } : { name: "RootTop HR" };
}

type Kind = "excel" | "pdf";

/** Common report layout: filter bar, Excel + PDF export, loading / error / empty states. */
export function ReportFrame({
  title,
  filters,
  summary,
  isLoading,
  error,
  isEmpty,
  emptyMessage,
  exportDoc,
  customPdf,
  children,
}: ReportFrameProps) {
  const [busy, setBusy] = useState<Kind | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const letterhead = useLetterhead();

  const run = async (kind: Kind) => {
    if (!exportDoc) return;
    setBusy(kind);
    setExportError(null);
    try {
      if (kind === "pdf" && customPdf) await customPdf(letterhead);
      else {
        // every export carries the company letterhead
        const doc = { ...exportDoc(), letterhead };
        await (kind === "excel" ? exportExcel(doc) : exportPdf(doc));
      }
    } catch (e) {
      console.error(e);
      setExportError(`Couldn't create the ${kind === "excel" ? "Excel" : "PDF"} file. Please try again.`);
    } finally {
      setBusy(null);
    }
  };

  const disabled = isLoading || isEmpty || busy !== null;

  return (
    <SectionCard
      title={title}
      actions={
        exportDoc && (
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => run("excel")} disabled={disabled}>
              <FileSpreadsheet className="size-4 text-success-strong" /> {busy === "excel" ? "Preparing…" : "Excel"}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => run("pdf")} disabled={disabled}>
              <FileText className="size-4 text-danger" /> {busy === "pdf" ? "Preparing…" : "PDF"}
            </Button>
          </div>
        )
      }
    >
      {filters && <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">{filters}</div>}
      {exportError && (
        <p role="alert" className="mx-5 mt-3 rounded-sm bg-danger/10 px-3 py-2 text-sm text-danger">
          {exportError}
        </p>
      )}
      <QueryState isLoading={isLoading} error={error} isEmpty={isEmpty} emptyMessage={emptyMessage ?? "No data for these filters"}>
        {summary && <div className="border-b border-line px-5 py-3">{summary}</div>}
        {children}
      </QueryState>
    </SectionCard>
  );
}

/** A row of small "label: value" stats for report summaries. */
export function StatRow({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2">
      {items.map((i) => (
        <div key={i.label}>
          <dt className="text-xs text-ink-muted">{i.label}</dt>
          <dd className="text-lg font-semibold text-ink">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}
