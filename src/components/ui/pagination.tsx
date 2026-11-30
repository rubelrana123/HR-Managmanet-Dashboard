import type { PaginationMeta } from "@/types/api";
import { Button } from "./button";

export function Pagination({
  meta,
  onPageChange,
  noun = "records",
}: {
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
  noun?: string;
}) {
  if (!meta || meta.total === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 text-sm text-ink-muted">
      <span>
        Page {meta.page} of {Math.max(meta.totalPages, 1)} · {meta.total} {noun}
      </span>
      {meta.totalPages > 1 && (
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" disabled={meta.page <= 1} onClick={() => onPageChange(meta.page - 1)}>
            Previous
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={meta.page >= meta.totalPages}
            onClick={() => onPageChange(meta.page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
