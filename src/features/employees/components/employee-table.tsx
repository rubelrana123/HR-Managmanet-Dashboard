"use client";

import { MoreVertical, Search } from "lucide-react";
import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  Input,
  PersonCell,
  SectionCard,
  Select,
  Table,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from "@/components/ui";
import { useDebounce } from "@/hooks/use-debounce";
import { ApiError } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import { useEmployees } from "../api";

const statusOptions = ["ACTIVE", "PROBATION", "CONFIRMED", "RESIGNED", "TERMINATED"].map((s) => ({
  label: s.charAt(0) + s.slice(1).toLowerCase(),
  value: s,
}));

const PAGE_SIZE = 10;

export function EmployeeTable() {
  const [search, setSearch] = useState("");
  const [jobStatus, setJobStatus] = useState("");
  const [page, setPage] = useState(1);
  const searchTerm = useDebounce(search.trim());

  const { data, isLoading, isError, error, isFetching } = useEmployees({
    searchTerm: searchTerm || undefined,
    jobStatus: jobStatus || undefined,
    page,
    limit: PAGE_SIZE,
    sortBy: "employeeCode",
    sortOrder: "asc",
  });

  const rows = data?.data ?? [];
  const meta = data?.meta;

  return (
    <SectionCard
      title="Employee List"
      actions={
        <>
          <div className="w-56">
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, code, email"
              className="h-9"
              icon={<Search className="size-4" />}
            />
          </div>
          <Select
            value={jobStatus}
            onChange={(e) => {
              setJobStatus(e.target.value);
              setPage(1);
            }}
            options={statusOptions}
            placeholder="All Status"
          />
        </>
      }
    >
      {isLoading ? (
        <div className="space-y-2 p-5">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-sm bg-page-bg" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState message={error instanceof ApiError ? error.message : "Could not load employees"} />
      ) : rows.length === 0 ? (
        <EmptyState />
      ) : (
        <div className={isFetching ? "opacity-60 transition-opacity" : undefined}>
          <Table>
            <THead>
              <tr>
                <Th>Employee</Th>
                <Th>Code</Th>
                <Th>Designation</Th>
                <Th>Department</Th>
                <Th>{"Join\nDate"}</Th>
                <Th>Status</Th>
                <Th className="w-12" />
              </tr>
            </THead>
            <TBody>
              {rows.map((e) => {
                const name = [e.firstName, e.lastName].filter(Boolean).join(" ");
                return (
                  <Tr key={e.id}>
                    <Td>
                      <PersonCell name={name} sub={e.branch?.name ?? e.email} avatar={<Avatar name={name} src={e.profilePhoto} />} />
                    </Td>
                    <Td>{e.employeeCode}</Td>
                    <Td>{e.designation?.name ?? "—"}</Td>
                    <Td>{e.department?.name ?? "—"}</Td>
                    <Td>{formatDate(e.joinDate)}</Td>
                    <Td>
                      <Badge>{e.jobStatus}</Badge>
                    </Td>
                    <Td>
                      <Button variant="ghost" size="icon" aria-label={`Actions for ${name}`}>
                        <MoreVertical className="size-4" />
                      </Button>
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-ink-muted">
          <span>
            Page {meta.page} of {meta.totalPages} · {meta.total} employees
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button variant="secondary" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
