import type { ReactNode } from "react";
import { ApiError } from "@/lib/api-client";
import { EmptyState } from "./empty-state";

/** Renders loading / error / empty states for a query, otherwise its children. */
export function QueryState({
  isLoading,
  error,
  isEmpty,
  emptyMessage,
  children,
}: {
  isLoading: boolean;
  error: unknown;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: ReactNode;
}) {
  if (isLoading) {
    return (
      <div className="space-y-2 p-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-sm bg-page-bg" />
        ))}
      </div>
    );
  }
  if (error) return <EmptyState message={errorMessage(error)} />;
  if (isEmpty) return <EmptyState message={emptyMessage} />;
  return <>{children}</>;
}

export function errorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) return "Unable to reach the server";
  return fallback;
}

export function FormError({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-sm bg-danger/10 px-3 py-2 text-sm text-danger">
      {errorMessage(error)}
    </p>
  );
}
