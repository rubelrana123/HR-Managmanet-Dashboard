import { z } from "zod";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");
const sameYear = (d: { fromDate: string; toDate: string }) => d.fromDate.slice(0, 4) === d.toDate.slice(0, 4);
const dayDiff = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000;

export const applyLeaveSchema = z
  .object({
    employeeId: z.string().min(1, "Select an employee"),
    leaveTypeId: z.string().min(1, "Select a leave type"),
    fromDate: date,
    toDate: date,
    dayType: z.enum(["FULL", "FIRST_HALF", "SECOND_HALF"]),
    reason: z.string().trim().min(3, "At least 3 characters").max(500),
  })
  .refine((d) => d.toDate >= d.fromDate, { message: "Must be on or after from date", path: ["toDate"] })
  .refine(sameYear, { message: "Can't span two calendar years", path: ["toDate"] })
  .refine((d) => dayDiff(d.fromDate, d.toDate) < 90, { message: "At most 90 days", path: ["toDate"] })
  .refine((d) => d.dayType === "FULL" || d.fromDate === d.toDate, {
    message: "Half day must be a single day",
    path: ["dayType"],
  });
export type ApplyLeaveInput = z.infer<typeof applyLeaveSchema>;

export const applyVisitSchema = z
  .object({
    employeeId: z.string().min(1, "Select an employee"),
    fromDate: date,
    toDate: date,
    clientName: z.string().trim().min(2, "At least 2 characters").max(120),
    purpose: z.string().trim().min(3, "At least 3 characters").max(500),
  })
  .refine((d) => d.toDate >= d.fromDate, { message: "Must be on or after from date", path: ["toDate"] })
  .refine((d) => dayDiff(d.fromDate, d.toDate) < 31, { message: "At most 31 days", path: ["toDate"] });
export type ApplyVisitInput = z.infer<typeof applyVisitSchema>;

const days = z.number({ message: "Required" });

export const balanceSchema = z.object({
  /** NaN / empty = use the leave type's yearly days */
  entitled: z.number().min(0).max(365).nullable(),
  carried: days.min(0).max(365),
  adjusted: days.min(-365).max(365),
  remarks: z.string().max(255).optional(),
});
export type BalanceInput = z.infer<typeof balanceSchema>;

export const leaveTypeSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(100),
  code: z
    .string()
    .trim()
    .min(1, "Required")
    .max(10, "At most 10 characters")
    .regex(/^[A-Za-z0-9_]+$/, "Letters, numbers and _ only"),
  yearlyDays: days.min(0).max(365),
  isUnpaid: z.boolean(),
  isHalfDayAllowed: z.boolean(),
  isActive: z.boolean(),
});
export type LeaveTypeInput = z.infer<typeof leaveTypeSchema>;
