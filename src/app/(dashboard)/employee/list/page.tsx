import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { EmployeeTable } from "@/features/employees";

export const metadata: Metadata = { title: "Employee List" };

export default function EmployeeListPage() {
  return (
    <div className="px-4 py-6 lg:px-6">
      <PageHeader title="Employee List" trail={["Employee", "Operation", "Employee List"]} />
      <EmployeeTable />
    </div>
  );
}
