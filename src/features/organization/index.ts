"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export interface Branch {
  id: string;
  name: string;
  timeZone?: string;
}

export interface Department {
  id: string;
  name: string;
}

export const organizationKeys = {
  branches: ["organization", "branches"] as const,
  departments: ["organization", "departments"] as const,
};

const toOptions = (items?: { id: string; name: string }[]) => (items ?? []).map((i) => ({ label: i.name, value: i.id }));

export function useBranches() {
  return useQuery({
    queryKey: organizationKeys.branches,
    queryFn: async () => (await api.get<Branch[]>("/branches")).data,
    staleTime: 5 * 60_000,
    select: (data) => ({ items: data, options: toOptions(data) }),
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: organizationKeys.departments,
    queryFn: async () => (await api.get<Department[]>("/departments")).data,
    staleTime: 5 * 60_000,
    select: (data) => ({ items: data, options: toOptions(data) }),
  });
}
