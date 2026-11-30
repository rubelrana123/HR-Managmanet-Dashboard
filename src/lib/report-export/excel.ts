import type { Borders, PaperSize, Cell as XlsxCell, Worksheet } from "exceljs";
import {
  BRAND,
  alignOf,
  argb,
  cellBold,
  cellFill,
  cellValue,
  displayValue,
  safeFileName,
  textOn,
  triggerDownload,
} from "./format";
import { printedOn } from "./letterhead";
import type { Cell, ReportColumn, ReportDocument } from "./types";

const NUM_FMT: Partial<Record<NonNullable<ReportColumn["format"]>, string>> = {
  number: "#,##0.##",
  percent: "0.0%",
  duration: "[h]:mm",
  date: "dd-mmm-yyyy",
};

const thin = { style: "thin" as const, color: { argb: argb(BRAND.border) } };
const borders: Partial<Borders> = { top: thin, left: thin, bottom: thin, right: thin };

/** Converts a display value into what Excel should store for the column's format. */
function excelValue(c: Cell, column: ReportColumn) {
  const v = cellValue(c);
  if (v === null || v === undefined || v === "") return null;
  switch (column.format) {
    case "percent":
      return typeof v === "number" ? v / 100 : v;
    case "duration":
      return typeof v === "number" ? v / 1440 : v; // minutes → fraction of a day
    case "date": {
      const s = String(v).slice(0, 10);
      return /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00Z`) : v;
    }
    default:
      return typeof v === "boolean" ? (v ? "Yes" : "No") : v;
  }
}

function styleDataCell(cell: XlsxCell, c: Cell, column: ReportColumn, zebra: boolean) {
  const fill = cellFill(c);
  cell.border = borders;
  cell.alignment = { vertical: "middle", horizontal: alignOf(column), wrapText: column.format === "text" || !column.format };
  if (NUM_FMT[column.format ?? "text"]) cell.numFmt = NUM_FMT[column.format!]!;
  if (fill) {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(fill) } };
    cell.font = { color: { argb: argb(textOn(fill)) }, bold: true, size: 10 };
  } else {
    if (zebra) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(BRAND.zebra) } };
    cell.font = { size: 10, bold: cellBold(c), color: { argb: argb(BRAND.ink) } };
  }
}

interface TableData {
  columns: ReportColumn[];
  rows: Cell[][];
  totals?: Cell[];
}

function autoWidths(ws: Worksheet, t: TableData) {
  t.columns.forEach((col, i) => {
    const longest = Math.max(
      ...col.header.split("\n").map((l) => l.length),
      ...t.rows.slice(0, 500).map((r) => displayValue(cellValue(r[i] ?? null), col).length),
    );
    // a declared width is a minimum; long content still gets room (capped)
    ws.getColumn(i + 1).width = Math.min(Math.max(longest + 2, col.width ?? 6), 48);
  });
}

/**
 * Writes header + body + totals at `startRow`; returns the next free row.
 * Also freezes the header, adds sort / filter buttons and repeats the header on printed pages.
 */
function writeTable(ws: Worksheet, startRow: number, t: TableData) {
  let r = startRow;
  const headerRow = r;
  t.columns.forEach((col, i) => {
    const cell = ws.getCell(r, i + 1);
    cell.value = col.header.replace(/\n/g, " ");
    cell.font = { bold: true, size: 10, color: { argb: argb(BRAND.headerText) } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(BRAND.primary) } };
    cell.alignment = { vertical: "middle", horizontal: alignOf(col), wrapText: true };
    cell.border = borders;
  });
  ws.getRow(r).height = 30;
  r++;

  t.rows.forEach((row, ri) => {
    t.columns.forEach((col, ci) => {
      const c = row[ci] ?? null;
      const cell = ws.getCell(r, ci + 1);
      cell.value = excelValue(c, col);
      styleDataCell(cell, c, col, ri % 2 === 1);
    });
    r++;
  });

  if (t.totals) {
    t.columns.forEach((col, ci) => {
      const c = t.totals![ci] ?? null;
      const cell = ws.getCell(r, ci + 1);
      cell.value = excelValue(c, col);
      styleDataCell(cell, c, col, false);
      cell.font = { bold: true, size: 10 };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb("#EEF2F6") } };
      cell.border = { ...borders, top: { style: "medium", color: { argb: argb(BRAND.primary) } } };
    });
    r++;
  }

  autoWidths(ws, t);
  ws.views = [{ state: "frozen", ySplit: headerRow, showGridLines: false }];
  if (t.rows.length) ws.autoFilter = { from: { row: headerRow, column: 1 }, to: { row: headerRow + t.rows.length, column: t.columns.length } };
  ws.pageSetup.printTitlesRow = `${headerRow}:${headerRow}`;
  return r;
}

/** Builds and downloads a formatted .xlsx: title block, filters, summary, styled table, totals, footnote. */
export async function exportExcel(doc: ReportDocument) {
  const { Workbook } = await import("exceljs");
  const wb = new Workbook();
  wb.creator = BRAND.company;
  wb.created = new Date();

  const sheetName = safeFileName(doc.title).slice(0, 31) || "Report";
  const ws = wb.addWorksheet(sheetName, {
    views: [{ showGridLines: false }],
    pageSetup: {
      orientation: doc.orientation ?? (doc.columns.length > 7 ? "landscape" : "portrait"),
      // Excel paper codes: 8 = A3, 9 = A4 (exceljs' PaperSize type omits A3)
      paperSize: (doc.paper === "a3" ? 8 : 9) as unknown as PaperSize,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 },
    },
    headerFooter: { oddFooter: `&L${doc.letterhead?.name ?? BRAND.company} — ${doc.title}&RPage &P of &N` },
  });
  const lastCol = doc.columns.length;
  const span = (row: number) => {
    if (lastCol > 1) ws.mergeCells(row, 1, row, lastCol);
  };

  // ── Letterhead + title block (centred, like the PDF) ──
  const company = doc.letterhead?.name ?? BRAND.company;
  const centred = { horizontal: "center" as const, vertical: "middle" as const, wrapText: true };
  let r = 1;
  ws.getCell(r, 1).value = company;
  ws.getCell(r, 1).font = { size: 15, bold: true, color: { argb: argb(BRAND.ink) } };
  ws.getCell(r, 1).alignment = centred;
  ws.getRow(r).height = 22;
  span(r++);
  if (doc.letterhead?.address) {
    ws.getCell(r, 1).value = doc.letterhead.address;
    ws.getCell(r, 1).font = { size: 9, color: { argb: argb(BRAND.muted) } };
    ws.getCell(r, 1).alignment = centred;
    span(r++);
  }
  r++;
  ws.getCell(r, 1).value = doc.title;
  ws.getCell(r, 1).font = { size: 13, bold: true, color: { argb: argb(BRAND.primary) } };
  ws.getCell(r, 1).alignment = centred;
  ws.getRow(r).height = 20;
  span(r++);
  const meta = [...(doc.filters ?? []).map((f) => `${f.label}: ${f.value}`), `Printed on: ${printedOn()}`].join("   |   ");
  ws.getCell(r, 1).value = meta;
  ws.getCell(r, 1).font = { size: 9, color: { argb: argb(BRAND.muted) } };
  ws.getCell(r, 1).alignment = { ...centred, vertical: "top" };
  ws.getRow(r).height = meta.length > 140 ? 28 : 16;
  span(r++);

  if (doc.summary?.length) {
    r++;
    ws.getCell(r, 1).value = doc.summary.map((s) => `${s.label}: ${s.value}`).join("    ·    ");
    ws.getCell(r, 1).font = { size: 10, bold: true, color: { argb: argb(BRAND.ink) } };
    ws.getCell(r, 1).alignment = { wrapText: true };
    span(r++);
  }
  r++;

  r = writeTable(ws, r, doc);

  if (doc.footnote) {
    r++;
    ws.getCell(r, 1).value = doc.footnote;
    ws.getCell(r, 1).font = { size: 9, italic: true, color: { argb: argb(BRAND.muted) } };
    ws.getCell(r, 1).alignment = { wrapText: true };
    span(r);
  }

  // breakdown tables: one worksheet each
  for (const section of doc.sections ?? []) {
    const sheet = wb.addWorksheet(safeFileName(section.title).slice(0, 31), {
      views: [{ showGridLines: false }],
      pageSetup: { ...ws.pageSetup, orientation: "portrait" },
    });
    sheet.getCell(1, 1).value = `${doc.title} — ${section.title}`;
    sheet.getCell(1, 1).font = { size: 14, bold: true, color: { argb: argb(BRAND.primary) } };
    if (section.columns.length > 1) sheet.mergeCells(1, 1, 1, section.columns.length);
    writeTable(sheet, 3, section);
  }

  const buffer = await wb.xlsx.writeBuffer();
  triggerDownload(
    new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    `${safeFileName(doc.fileName)}.xlsx`,
  );
}
