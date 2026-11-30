import type { Cell, CellValue, ReportColumn } from "./types";

export const BRAND = {
  company: "RootTop HR",
  primary: "#3866FF",
  headerText: "#FFFFFF",
  zebra: "#F5F8FF",
  border: "#EAECF0",
  ink: "#101828",
  muted: "#667085",
} as const;

export const cellValue = (c: Cell): CellValue => (c !== null && typeof c === "object" ? c.value : c);
export const cellFill = (c: Cell) => (c !== null && typeof c === "object" ? c.fill : undefined);
export const cellBold = (c: Cell) => (c !== null && typeof c === "object" ? !!c.bold : false);

const pad = (n: number) => String(n).padStart(2, "0");

/** Display text for a cell (PDF, and Excel width estimates). */
export function displayValue(v: CellValue, column: ReportColumn): string {
  if (v === null || v === undefined || v === "") return "";
  switch (column.format) {
    case "percent":
      return typeof v === "number" ? `${Math.round(v * 10) / 10}%` : String(v);
    case "duration": {
      if (typeof v !== "number") return String(v);
      const m = Math.round(v);
      return `${Math.floor(m / 60)}:${pad(m % 60)}`;
    }
    case "date": {
      const s = String(v).slice(0, 10);
      const [y, mo, d] = s.split("-");
      return y && mo && d ? `${d}-${mo}-${y}` : s;
    }
    case "number":
      return typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: 2 }) : String(v);
    default:
      return typeof v === "boolean" ? (v ? "Yes" : "No") : String(v);
  }
}

export const alignOf = (c: ReportColumn): "left" | "center" | "right" =>
  c.align ?? (c.format && c.format !== "text" && c.format !== "date" ? "right" : "left");


/** "#3866FF" → [56, 102, 255] */
export const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

/** "#3866FF" → "FF3866FF" (exceljs ARGB) */
export const argb = (hex: string) => `FF${hex.replace("#", "").toUpperCase()}`;

/** Black or white text, whichever reads better on the fill. */
export const textOn = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? BRAND.ink : "#FFFFFF";
};

export function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const safeFileName = (s: string) => s.replace(/[\\/:*?"<>|]+/g, "-").trim();
