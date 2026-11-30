"use client";

import { forwardRef, type SelectHTMLAttributes } from "react";
import { FormSelect } from "@/components/ui";
import { useEmployees } from "../api";

/** Employee select fed by the first 100 employees (backend max page size). */
export const EmployeePicker = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { placeholder?: string }>(
  ({ placeholder = "Select employee", ...props }, ref) => {
    const { data, isLoading } = useEmployees({ limit: 100, sortBy: "employeeCode", sortOrder: "asc" });
    const options = (data?.data ?? []).map((e) => ({
      value: e.id,
      label: `${e.employeeCode} — ${[e.firstName, e.lastName].filter(Boolean).join(" ")}`,
    }));
    return <FormSelect ref={ref} options={options} placeholder={isLoading ? "Loading…" : placeholder} {...props} />;
  },
);
EmployeePicker.displayName = "EmployeePicker";
