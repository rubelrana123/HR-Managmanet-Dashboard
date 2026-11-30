// Public surface of the attendance feature for OTHER features (hooks, constants, types).
// Route pages import their page component directly from ./components/* so each route
// only bundles what it renders (a barrel of page components pulls charts into every page).
export { attendanceKeys } from "./api/keys";
export { useAttendanceSummary, useMissedAttendance, useTodayBoard } from "./api/records";
export { FLAG_META } from "./constants";
export type * from "./types";
