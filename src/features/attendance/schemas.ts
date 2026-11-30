import { z } from "zod";

const time = z.union([z.literal(""), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm")]);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");
const optionalText = z.string().max(255).optional();
const minutes = z.number({ message: "Required" }).int("Whole minutes").min(0).max(720, "At most 720");

const atLeastOneTime = (d: { inTime?: string; outTime?: string }) => !!(d.inTime || d.outTime);
const timeMsg = { message: "Provide in time and/or out time", path: ["inTime"] };

export const manualEntrySchema = z
  .object({
    employeeId: z.string().min(1, "Select an employee"),
    attendanceDate: date,
    inTime: time,
    outTime: time,
    remarks: optionalText,
  })
  .refine(atLeastOneTime, timeMsg);
export type ManualEntryInput = z.infer<typeof manualEntrySchema>;

export const editTimesSchema = z
  .object({ inTime: time, outTime: time, remarks: optionalText })
  .refine(atLeastOneTime, timeMsg);
export type EditTimesInput = z.infer<typeof editTimesSchema>;

export const processSchema = z
  .object({ fromDate: date, toDate: date, departmentId: z.string().optional() })
  .refine((d) => d.toDate >= d.fromDate, { message: "To date must be on or after from date", path: ["toDate"] })
  .refine((d) => (Date.parse(d.toDate) - Date.parse(d.fromDate)) / 86_400_000 < 31, {
    message: "At most 31 days at a time",
    path: ["toDate"],
  });
export type ProcessInput = z.infer<typeof processSchema>;

export const policySchema = z
  .object({
    name: z.string().min(2, "At least 2 characters").max(100),
    effectiveFrom: date,
    hasDifferentInTimes: z.boolean(),
    discardWeekendAttendance: z.boolean(),
    inTime: time.refine(Boolean, "Required"),
    workingHours: z.number({ message: "Required" }).positive("Must be > 0").max(24),
    delayBufferMinutes: minutes,
    extremeDelayBufferMinutes: minutes,
    earlyOutTime: time,
    breakTimeMinutes: minutes,
    weekendDays: z.array(z.number().int().min(0).max(6)).max(6, "At least one working day is required"),
    /** Per-weekday overrides, used when hasDifferentInTimes is on. Blank = use the schedule. */
    overrides: z.array(
      z.object({ weekday: z.number(), inTime: time, workingHours: z.number().min(0).max(24).optional() }),
    ),
  })
  .refine((p) => p.extremeDelayBufferMinutes >= p.delayBufferMinutes, {
    message: "Must be ≥ delay buffer",
    path: ["extremeDelayBufferMinutes"],
  });
export type PolicyInput = z.infer<typeof policySchema>;

export const mappingSchema = z.object({
  policyId: z.string().min(1, "Select a policy"),
  effectiveDate: date,
  branchId: z.string().optional(),
  departmentId: z.string().optional(),
  employeeId: z.string().optional(),
});
export type MappingInput = z.infer<typeof mappingSchema>;

export const holidaySchema = z
  .object({
    description: z.string().min(2, "At least 2 characters").max(150),
    fromDate: date,
    toDate: date,
    branchIds: z.array(z.string()),
    departmentIds: z.array(z.string()),
  })
  .refine((h) => h.toDate >= h.fromDate, { message: "To date must be on or after from date", path: ["toDate"] });
export type HolidayInput = z.infer<typeof holidaySchema>;

export const hotspotSchema = z.object({
  name: z.string().min(2, "At least 2 characters").max(100),
  branchId: z.string().min(1, "Select a branch"),
  latitude: z.number({ message: "Required" }).min(-90).max(90),
  longitude: z.number({ message: "Required" }).min(-180).max(180),
  approvalRadius: z.number({ message: "Required" }).int().min(1, "At least 1 m").max(50_000),
  address: optionalText,
  remoteAttendanceAllowed: z.boolean(),
  approvalRequiredForOtherBranchEmployees: z.boolean(),
});
export type HotspotInput = z.infer<typeof hotspotSchema>;

export const configurationSchema = z.object({
  reconciliationDaysBack: z.number({ message: "Required" }).int().min(0).max(90, "At most 90"),
  reconciliationMaxPerMonth: z.number({ message: "Required" }).int().min(0).max(31, "At most 31"),
  maxHoursCheckInToOut: z.number({ message: "Required" }).int().min(1).max(24, "At most 24"),
  isPhotoMandatory: z.boolean(),
});
export type ConfigurationInput = z.infer<typeof configurationSchema>;

/** "" → undefined so optional fields aren't sent. */
export const blankToUndef = (v?: string) => (v ? v : undefined);
