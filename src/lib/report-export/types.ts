import type { Letterhead } from "./letterhead";

/**
 * One description of a report, rendered to Excel (exceljs) or PDF (jspdf-autotable).
 * Reports build this from the rows they already show; the renderers handle all styling.
 */

export type CellFormat =
  /** plain text (default) */
  | "text"
  /** number, right-aligned */
  | "number"
  /** value is a percentage 0–100 (e.g. 95.5) */
  | "percent"
  /** value is a number of minutes; Excel stores it as a time so totals work ([h]:mm) */
  | "duration"
  /** value is "YYYY-MM-DD" (or an ISO timestamp); Excel stores a real date */
  | "date";

export interface ReportColumn {
  header: string;
  format?: CellFormat;
  /** Excel width in characters; auto-sized from content when omitted */
  width?: number;
  align?: "left" | "center" | "right";
}

export type CellValue = string | number | boolean | null | undefined;

/** A cell may carry a background (hex, e.g. "#12B76A") and bold text, e.g. status grids. */
export type Cell = CellValue | { value: CellValue; fill?: string; bold?: boolean };

export interface ReportDocument {
  /** File name without extension */
  fileName: string;
  title: string;
  /** Active filters, printed under the title, e.g. { label: "Period", value: "01-11-2026 – 30-11-2026" } */
  filters?: { label: string; value: string }[];
  /** Headline figures, printed above the table */
  summary?: { label: string; value: string | number }[];
  columns: ReportColumn[];
  rows: Cell[][];
  /** Optional bold totals row at the bottom */
  totals?: Cell[];
  /** Small print under the table, e.g. how a figure is calculated */
  footnote?: string;
  /** PDF page orientation; defaults to landscape when there are more than 7 columns */
  orientation?: "portrait" | "landscape";
  /** Paper size for PDF and Excel print setup; A3 suits very wide grids. Default A4. */
  paper?: "a4" | "a3";
  /** Further tables after the main one (each with its own heading), e.g. breakdowns. */
  sections?: ReportSection[];
  /** Company letterhead for the PDF and Excel title block; ReportFrame fills it from the session. */
  letterhead?: Letterhead;
}

export interface ReportSection {
  title: string;
  columns: ReportColumn[];
  rows: Cell[][];
  totals?: Cell[];
}
