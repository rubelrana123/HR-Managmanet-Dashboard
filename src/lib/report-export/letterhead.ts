import type { jsPDF as JsPDF } from "jspdf";

export interface Letterhead {
  name: string;
  address?: string | null;
  /** Logo URL (PNG / JPEG); skipped if it can't be loaded (e.g. CORS). */
  logoUrl?: string | null;
}

export interface LoadedLogo {
  dataUrl: string;
  format: "PNG" | "JPEG";
  width: number;
  height: number;
}

/** Downloads the logo and reads its size. Returns null on any failure — the letterhead then has no logo. */
export async function loadLogo(url?: string | null): Promise<LoadedLogo | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) return null;
    const blob = await res.blob();
    const format = blob.type.includes("png") ? "PNG" : blob.type.includes("jpeg") || blob.type.includes("jpg") ? "JPEG" : null;
    if (!format) return null;
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    const size = await new Promise<{ width: number; height: number }>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = reject;
      img.src = dataUrl;
    });
    return { dataUrl, format, ...size };
  } catch {
    return null;
  }
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "30-11-2026 09:41 AM" */
export function printedOn(d = new Date()) {
  const h = d.getHours() % 12 || 12;
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(h)}:${pad(d.getMinutes())} ${d.getHours() < 12 ? "AM" : "PM"}`;
}

/**
 * Footer on every page: "Printed on …" (plus an optional label) bottom-left, "Page X of Y" bottom-right.
 * Call once, after all content is drawn.
 */
export function drawFooter(pdf: JsPDF, margin: number, label?: string) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const pages = pdf.getNumberOfPages();
  const left = [`Printed on ${printedOn()}`, label].filter(Boolean).join("   ·   ");
  for (let p = 1; p <= pages; p++) {
    pdf.setPage(p);
    pdf.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(75, 85, 99);
    pdf.text(left, margin, pageHeight - 12);
    pdf.text(`Page ${p} of ${pages}`, pageWidth - margin, pageHeight - 12, { align: "right" });
  }
}

/**
 * Company letterhead: logo top-left, company name and address centred, a rule, then the
 * report title centred. Returns the y position below it.
 */
export function drawLetterhead(pdf: JsPDF, head: Letterhead, logo: LoadedLogo | null, title: string, margin: number) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const center = pageWidth / 2;
  let y = margin;

  if (logo) {
    const h = 34;
    const w = Math.min((logo.width / logo.height) * h, 90);
    // "FAST" compression keeps a large source logo from bloating every PDF
    pdf.addImage(logo.dataUrl, logo.format, margin, y, w, h, undefined, "FAST");
  }

  pdf.setFont("helvetica", "bold").setFontSize(15).setTextColor(17, 24, 39);
  pdf.text(head.name, center, y + 12, { align: "center" });
  y += 16;

  if (head.address) {
    pdf.setFont("helvetica", "normal").setFontSize(9).setTextColor(55, 65, 81);
    const lines = pdf.splitTextToSize(head.address, pageWidth - margin * 2 - 200);
    pdf.text(lines, center, y + 10, { align: "center" });
    y += lines.length * 11;
  }

  y = Math.max(y + 10, margin + 40);
  pdf.setDrawColor(209, 213, 219).setLineWidth(0.6).line(margin, y, pageWidth - margin, y);
  y += 20;

  pdf.setFont("helvetica", "bold").setFontSize(12).setTextColor(17, 24, 39);
  pdf.text(title, center, y, { align: "center" });
  return y + 12;
}
