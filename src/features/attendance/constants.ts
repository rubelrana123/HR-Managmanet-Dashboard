import type { AttendanceFlag } from "./types";

/**
 * Display metadata for each attendance flag. `color` is a CSS var so charts and dots share it;
 * `hex` is the same colour as a literal for Excel / PDF exports (CSS variables only work on screen).
 */
export const FLAG_META: Record<AttendanceFlag, { label: string; color: string; dot: string; hex: string }> = {
  P: { label: "Present", color: "var(--color-success)", dot: "bg-success", hex: "#12B76A" },
  D: { label: "Delay", color: "var(--color-warning)", dot: "bg-warning", hex: "#FDB022" },
  E: { label: "Extreme Delay", color: "var(--color-warning-strong)", dot: "bg-warning-strong", hex: "#EF6820" },
  A: { label: "Absent", color: "var(--color-danger)", dot: "bg-danger", hex: "#F04438" },
  L: { label: "Leave", color: "var(--color-info)", dot: "bg-info", hex: "#6CD4E6" },
  LFH: { label: "Leave 1st Half", color: "var(--color-info)", dot: "bg-info", hex: "#6CD4E6" },
  LSH: { label: "Leave 2nd Half", color: "var(--color-info)", dot: "bg-info", hex: "#6CD4E6" },
  HL: { label: "Hourly Leave", color: "var(--color-info)", dot: "bg-info", hex: "#6CD4E6" },
  V: { label: "Visit", color: "var(--color-visit)", dot: "bg-visit", hex: "#9B59B6" },
  H: { label: "Holiday", color: "var(--color-primary-200)", dot: "bg-primary-200", hex: "#C1D0FF" },
  W: { label: "Weekend", color: "var(--color-weekend)", dot: "bg-weekend", hex: "#B4A5F5" },
};

export const FLAGS = Object.keys(FLAG_META) as AttendanceFlag[];

export const FLAG_OPTIONS = FLAGS.map((f) => ({ label: `${FLAG_META[f].label} (${f})`, value: f }));

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Backend limits. */
export const MAX_QUERY_RANGE_DAYS = 92;
export const MAX_PROCESS_RANGE_DAYS = 31;
