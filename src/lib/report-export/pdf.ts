import type { jsPDF as JsPDF } from "jspdf";
import {
  BRAND,
  alignOf,
  cellBold,
  cellFill,
  cellValue,
  displayValue,
  hexToRgb,
  safeFileName,
  textOn,
} from "./format";
import { drawFooter, drawLetterhead, loadLogo } from "./letterhead";
import type { Cell, ReportColumn, ReportDocument } from "./types";

const MARGIN = 28; // pt

/**
 * jsPDF's built-in Helvetica only covers Latin-1 / WinAnsi. Map the few typographic characters we
 * use that fall outside it; anything else outside the range (e.g. Bangla) would need an embedded font.
 */
const REPLACEMENTS: Record<string, string> = { "−": "-", "→": "->", "←": "<-", "≤": "<=", "≥": ">=", "✓": "Yes", "৳": "Tk " };
const pdfText = (s: string) => s.replace(/[−→←≤≥✓৳]/g, (c) => REPLACEMENTS[c] ?? c);

interface TableData {
  columns: ReportColumn[];
  rows: Cell[][];
  totals?: Cell[];
}

type AutoTable = (typeof import("jspdf-autotable"))["autoTable"];

const lastY = (pdf: JsPDF, fallback: number) => (pdf as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? fallback;

/** Draws one styled table (repeating header, zebra rows, coloured cells, bold totals). Returns the y below it. */
function drawTable(pdf: JsPDF, autoTable: AutoTable, startY: number, t: TableData, wide = false) {
  const toText = (row: Cell[]) => t.columns.map((col, i) => pdfText(displayValue(cellValue(row[i] ?? null), col)));
  // many columns need a smaller font; A3 ("wide") has room for a larger one
  const dense = t.columns.length > 14 && !wide;

  autoTable(pdf, {
    startY,
    margin: { left: MARGIN, right: MARGIN, top: MARGIN, bottom: MARGIN + 10 },
    head: [t.columns.map((c) => pdfText(c.header.replace(/\n/g, " ")))],
    body: t.rows.map(toText),
    foot: t.totals ? [toText(t.totals)] : undefined,
    showFoot: "lastPage",
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: dense ? 6.5 : 8,
      cellPadding: dense ? 2 : 4,
      lineColor: hexToRgb(BRAND.border),
      lineWidth: 0.5,
      textColor: hexToRgb(BRAND.ink),
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: { fillColor: hexToRgb(BRAND.primary), textColor: 255, fontStyle: "bold", halign: "center" },
    footStyles: { fillColor: [238, 242, 246], textColor: hexToRgb(BRAND.ink), fontStyle: "bold" },
    alternateRowStyles: { fillColor: hexToRgb(BRAND.zebra) },
    columnStyles: Object.fromEntries(t.columns.map((c, i) => [i, { halign: alignOf(c) }])),
    didParseCell: (data) => {
      if (data.section === "foot") {
        // totals follow their column's alignment (numbers right-aligned)
        const col = t.columns[data.column.index];
        if (col) data.cell.styles.halign = alignOf(col);
        return;
      }
      if (data.section !== "body") return;
      const source = t.rows[data.row.index]?.[data.column.index] ?? null;
      const fill = cellFill(source);
      if (fill) {
        data.cell.styles.fillColor = hexToRgb(fill);
        data.cell.styles.textColor = hexToRgb(textOn(fill));
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.halign = "center";
      } else if (cellBold(source)) {
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  return lastY(pdf, startY);
}

/** Builds and downloads a PDF: title block, filters, summary, styled table(s), footnote, page numbers. */
export async function exportPdf(doc: ReportDocument) {
  const letterhead = doc.letterhead ?? { name: BRAND.company };
  const [{ jsPDF }, { autoTable }, logo] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
    loadLogo(letterhead.logoUrl),
  ]);

  const orientation = doc.orientation ?? (doc.columns.length > 7 ? "landscape" : "portrait");
  const pdf = new jsPDF({ orientation, unit: "pt", format: doc.paper ?? "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const contentWidth = pageWidth - MARGIN * 2;

  /** Starts a new page if `needed` pt don't fit below `y`. */
  const ensureSpace = (y: number, needed: number) => {
    if (y + needed <= pageHeight - MARGIN - 10) return y;
    pdf.addPage();
    return MARGIN;
  };

  // ── Letterhead + title (first page) ──
  let y = drawLetterhead(
    pdf,
    { ...letterhead, name: pdfText(letterhead.name), address: letterhead.address ? pdfText(letterhead.address) : null },
    logo,
    pdfText(doc.title),
    MARGIN,
  );

  if (doc.filters?.length) {
    // filters centred under the title, like the period line on a printed report
    pdf.setFont("helvetica", "normal").setFontSize(9).setTextColor(...hexToRgb(BRAND.muted));
    const lines = pdf.splitTextToSize(pdfText(doc.filters.map((f) => `${f.label}: ${f.value}`).join("    |    ")), contentWidth);
    pdf.text(lines, pageWidth / 2, y + 2, { align: "center" });
    y += lines.length * 11 + 8;
  }

  if (doc.summary?.length) {
    pdf.setFont("helvetica", "bold").setFontSize(10).setTextColor(...hexToRgb(BRAND.ink));
    const lines = pdf.splitTextToSize(pdfText(doc.summary.map((s) => `${s.label}: ${s.value}`).join("     ·     ")), contentWidth);
    pdf.text(lines, MARGIN, y + 4);
    y += lines.length * 12 + 8;
  }

  // ── Main table ──
  y = drawTable(pdf, autoTable, y, doc, doc.paper === "a3");

  // ── Footnote ──
  if (doc.footnote) {
    pdf.setFont("helvetica", "italic").setFontSize(8).setTextColor(...hexToRgb(BRAND.muted));
    const lines = pdf.splitTextToSize(pdfText(doc.footnote), contentWidth);
    y = ensureSpace(y + 6, lines.length * 10 + 6);
    pdf.text(lines, MARGIN, y + 10);
    y += lines.length * 10 + 6;
  }

  // ── Breakdown tables ──
  for (const section of doc.sections ?? []) {
    y = ensureSpace(y + 18, 80); // heading + a few rows, else start a new page
    pdf.setFont("helvetica", "bold").setFontSize(12).setTextColor(...hexToRgb(BRAND.primary));
    pdf.text(pdfText(section.title), MARGIN, y);
    y = drawTable(pdf, autoTable, y + 8, section);
  }

  drawFooter(pdf, MARGIN, pdfText(`${letterhead.name} — ${doc.title}`));

  pdf.save(`${safeFileName(doc.fileName)}.pdf`);
}
