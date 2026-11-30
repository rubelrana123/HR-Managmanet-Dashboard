import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const pad = (n: number) => String(n).padStart(2, "0");
const toDate = (d: Date | string) => (typeof d === "string" ? new Date(d) : d);

/** DD-MM-YYYY — range pickers. */
export function formatDate(date: Date | string): string {
  const d = toDate(date);
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
}

/** "Sat, Nov 28" — lists. */
export function formatShortDate(date: Date | string): string {
  return toDate(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

/** "June 11, 2026" — notices. */
export function formatLongDate(date: Date | string): string {
  return toDate(date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

/** YYYY-MM-DD — the backend's date format. */
export function toApiDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/** Default office time zone (backend default per branch). */
export const OFFICE_TIME_ZONE = "Asia/Dhaka";

/** ISO timestamp → "HH:mm" in the office time zone. */
export function formatTime(iso: string | null | undefined, timeZone = OFFICE_TIME_ZONE): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone });
}

/** 485 → "8h 05m". */
export function formatMinutes(min: number | null | undefined): string {
  if (!min) return "—";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}

/** Backend DATE columns arrive as ISO at midnight UTC; take the date part to avoid TZ shifts. */
export function dateOnly(iso: string): string {
  return iso.slice(0, 10);
}
