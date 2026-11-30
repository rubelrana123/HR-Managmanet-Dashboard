import type { Role } from "@/types/api";

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role: Role;
  image?: string | null;
  /** The user's company (null for super admin); used for report letterheads. */
  company?: CompanyInfo | null;
}

export interface CompanyInfo {
  id: string;
  name: string;
  address?: string | null;
  logoUrl?: string | null;
  contactNumber?: string | null;
  contactEmail?: string | null;
}

export interface LoginResponse {
  token: string;
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}
