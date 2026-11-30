export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccess<T> {
  success: true;
  message: string;
  meta?: PaginationMeta;
  data: T;
}

export interface ApiErrorSource {
  path: string;
  message: string;
}

export interface ApiFailure {
  success: false;
  message: string;
  errorSources?: ApiErrorSource[];
}

export type Role = "SUPER_ADMIN" | "ADMIN" | "HR_MANAGER" | "EMPLOYEE";

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
