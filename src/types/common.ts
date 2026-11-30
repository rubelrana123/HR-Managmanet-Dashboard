export interface Named {
  id: string;
  name: string;
}

/** The backend's `employeeBrief` select, embedded in attendance, leave and visit records. */
export interface EmployeeBrief {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName?: string | null;
  branch?: Named | null;
  department?: Named | null;
  designation?: Named | null;
}

/** Shared request lifecycle (reconciliation, leave, visit). */
export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
