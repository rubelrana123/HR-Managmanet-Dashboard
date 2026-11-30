import { formatShortDate } from "@/lib/utils";
import type { LeaveDayType } from "./types";

export const DAY_TYPE_LABEL: Record<LeaveDayType, string> = {
  FULL: "Full day",
  FIRST_HALF: "1st half",
  SECOND_HALF: "2nd half",
};

/** "Mon, Dec 7" or "Mon, Dec 7 – Thu, Dec 10" */
export function dateSpan(from: string, to: string) {
  return from.slice(0, 10) === to.slice(0, 10) ? formatShortDate(from) : `${formatShortDate(from)} – ${formatShortDate(to)}`;
}

/** 1 → "1 day", 2.5 → "2.5 days" */
export const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export const visitSerial = (n: number) => `VA-${String(n).padStart(4, "0")}`;
