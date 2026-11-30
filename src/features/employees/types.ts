import type { PaginationParams } from "@/types/api";

export type JobStatus = "ACTIVE" | "PROBATION" | "CONFIRMED" | "RESIGNED" | "TERMINATED" | (string & {});

interface Named {
  id: string;
  name: string;
}

/** Subset of the backend Employee model the list needs. */
export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName?: string | null;
  email: string;
  mobileNumber?: string | null;
  profilePhoto?: string | null;
  joinDate: string;
  jobStatus: JobStatus;
  branch?: Named | null;
  department?: Named | null;
  designation?: Named | null;
}

export interface EmployeeListParams extends PaginationParams {
  searchTerm?: string;
  departmentId?: string;
  jobStatus?: string;
}
