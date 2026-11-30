/**
 * "Monthly Attendance Report" PDF in the classic HR layout:
 * company letterhead, one table per group, two rows per employee (In / Out times), day cells
 * coloured by status, whole-day W / A / L / V / H blocks, and a Total column.
 */
import type { CellDef, RowInput } from "jspdf-autotable";
import { employeeName } from "@/components/shared/employee-cell";
import { drawFooter, drawLetterhead, loadLogo, type Letterhead } from "@/lib/report-export/letterhead";
import { formatDate, OFFICE_TIME_ZONE } from "@/lib/utils";
import type { AttendanceFlag, DailyReportRow, EmployeeBrief } from "../../types";

export interface MonthlyAttendanceInput {
  company: Letterhead;
  fromDate: string;
  toDate: string;
  /** e.g. Branch / Department filters; shown under the title when set */
  filters: { label: string; value: string }[];
  days: { key: string; day: number }[];
  employees: { employee: EmployeeBrief; byDate: Map<string, DailyReportRow> }[];
  fileName: string;
}

type Rgb = [number, number, number];

/** Cell fills per status (Present has none). */
const FILL: Partial<Record<AttendanceFlag, Rgb>> = {
  W: [69, 196, 232], // weekend — cyan
  H: [69, 196, 232], // holiday — same block colour as weekend
  A: [226, 92, 92], // absent — red
  L: [141, 189, 187], // leave — teal grey
  LFH: [141, 189, 187],
  LSH: [141, 189, 187],
  HL: [141, 189, 187],
  D: [252, 228, 170], // delay — light amber
  E: [247, 167, 56], // extreme delay — orange
};

/** Statuses shown as one block spanning the In and Out rows, with this letter. */
const BLOCK: Partial<Record<AttendanceFlag, string>> = { W: "W", H: "H", A: "A", L: "L", V: "V" };

const LINE: Rgb = [209, 213, 219];
const INK: Rgb = [17, 24, 39];
const MARGIN = 18;

const time12 = (iso: string | null) => {
  if (!iso) return "-";
  // "09:20 AM" → "09:20\nAM" so it wraps cleanly in the narrow day column
  return new Date(iso)
    .toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: OFFICE_TIME_ZONE })
    .replace(" ", "\n");
};


function totals(byDate: Map<string, DailyReportRow>) {
  let present = 0;
  let absent = 0;
  let worked = 0;
  byDate.forEach((r) => {
    if (r.flag === "P" || r.flag === "D" || r.flag === "E") {
      present += 1;
      worked += r.workingMinutes;
    }
    if (r.flag === "A") absent += 1;
  });
  const avg = present ? Math.round((worked / present / 60) * 100) / 100 : 0;
  return `Present : ${present}\nAbsent : ${absent}\nAvg. Working Hours :\n${avg} (H)`;
}

/** Two body rows (In, Out) for one employee. Cells spanning both rows are left out of the Out row. */
function employeeRows(e: MonthlyAttendanceInput["employees"][number], days: MonthlyAttendanceInput["days"]): RowInput[] {
  const who = [e.employee.employeeCode, employeeName(e.employee), e.employee.designation?.name].filter(Boolean).join("\n");
  const inRow: CellDef[] = [
    { content: who, rowSpan: 2, styles: { halign: "left", valign: "middle" } },
    { content: "In", styles: { halign: "left" } },
  ];
  const outRow: CellDef[] = [{ content: "Out", styles: { halign: "left" } }];

  for (const d of days) {
    const r = e.byDate.get(d.key);
    if (!r) {
      inRow.push({ content: "", rowSpan: 2 });
      continue;
    }
    const fill = FILL[r.flag];
    const block = BLOCK[r.flag];
    // whole-day statuses without punches: one block across In and Out
    if (block && !r.inTime) {
      inRow.push({
        content: block,
        rowSpan: 2,
        styles: { fillColor: fill ?? [255, 255, 255], fontStyle: "bold", fontSize: 7, valign: "middle", textColor: block === "V" ? INK : [17, 24, 39] },
      });
      continue;
    }
    const styles = fill ? { fillColor: fill } : {};
    inRow.push({ content: time12(r.inTime), styles });
    outRow.push({ content: r.outTime ? time12(r.outTime) : "-", styles });
  }

  inRow.push({ content: totals(e.byDate), rowSpan: 2, styles: { halign: "right", valign: "middle", fontStyle: "bold" } });
  return [inRow, outRow];
}

export async function exportMonthlyAttendancePdf(input: MonthlyAttendanceInput) {
  const [{ jsPDF }, { autoTable }, logo] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
    loadLogo(input.company.logoUrl),
  ]);

  const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  let y = drawLetterhead(
    pdf,
    input.company,
    logo,
    `Monthly Attendance Report (${formatDate(input.fromDate)} To ${formatDate(input.toDate)})`,
    MARGIN,
  );
  if (input.filters.length) {
    pdf.setFont("helvetica", "normal").setFontSize(8).setTextColor(75, 85, 99);
    pdf.text(input.filters.map((f) => `${f.label}: ${f.value}`).join("   |   "), pageWidth / 2, y, { align: "center" });
    y += 10;
  }

  // one table per department (the group heading), departments in name order
  const groups = new Map<string, MonthlyAttendanceInput["employees"]>();
  for (const e of input.employees) {
    const g = e.employee.department?.name ?? "General Employees";
    groups.set(g, [...(groups.get(g) ?? []), e]);
  }
  const sorted = [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));

  const month = new Date(`${input.fromDate}T00:00:00`).toLocaleDateString("en-US", { month: "short" });
  const head: CellDef[] = [
    { content: "Employee", styles: { halign: "left" } },
    { content: "In/Out", styles: { halign: "left" } },
    ...input.days.map((d) => ({ content: `${d.day}\n${month}` })),
    { content: "Total" },
  ];

  // fixed widths: day columns share what's left after Employee, In/Out and Total
  const empW = 74;
  const ioW = 24;
  const totalW = 78;
  const dayW = (pageWidth - MARGIN * 2 - empW - ioW - totalW) / input.days.length;

  for (const [group, employees] of sorted) {
    if (y > pageHeight - 120) {
      pdf.addPage();
      y = MARGIN;
    }
    pdf.setFont("helvetica", "normal").setFontSize(14).setTextColor(...INK);
    pdf.text(group, MARGIN, y + 14);

    autoTable(pdf, {
      startY: y + 22,
      margin: { left: MARGIN, right: MARGIN, top: MARGIN, bottom: 28 },
      head: [head],
      body: employees.flatMap((e) => employeeRows(e, input.days)),
      theme: "grid",
      rowPageBreak: "avoid",
      styles: {
        font: "helvetica",
        fontSize: 5.6,
        cellPadding: { top: 2.5, bottom: 2.5, left: 1.5, right: 1.5 },
        halign: "center",
        valign: "middle",
        lineColor: LINE,
        lineWidth: 0.4,
        textColor: INK,
        overflow: "linebreak",
      },
      headStyles: { fillColor: [255, 255, 255], textColor: INK, fontStyle: "bold", fontSize: 6, halign: "left", valign: "bottom" },
      columnStyles: {
        0: { cellWidth: empW, fontSize: 6 },
        1: { cellWidth: ioW, fontSize: 6 },
        ...Object.fromEntries(input.days.map((_, i) => [i + 2, { cellWidth: dayW }])),
        [input.days.length + 2]: { cellWidth: totalW, fontSize: 6 },
      },
    });

    y = ((pdf as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 22;
  }

  drawFooter(pdf, MARGIN);
  pdf.save(`${input.fileName}.pdf`);
}
