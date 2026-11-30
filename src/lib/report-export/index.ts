// Renderers are loaded on demand (exceljs / jspdf are large), so importing this module is cheap.
export type { Cell, CellFormat, CellValue, ReportColumn, ReportDocument } from "./types";
export type { Letterhead } from "./letterhead";

export const exportExcel = async (doc: import("./types").ReportDocument) => (await import("./excel")).exportExcel(doc);
export const exportPdf = async (doc: import("./types").ReportDocument) => (await import("./pdf")).exportPdf(doc);
