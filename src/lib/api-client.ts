import { env } from "@/config/env";
import type { ApiErrorSource, ApiFailure, ApiSuccess } from "@/types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly errorSources: ApiErrorSource[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type Query = Record<string, string | number | boolean | null | undefined>;

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Query;
  /** Internal: prevents infinite refresh loops. */
  _retry?: boolean;
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`${env.NEXT_PUBLIC_API_URL}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  return url.toString();
}

let refreshing: Promise<boolean> | null = null;

/** Single-flight refresh: concurrent 401s share one refresh call. */
function refreshSession(): Promise<boolean> {
  refreshing ??= fetch(buildUrl("/auth/refresh-token"), { method: "POST", credentials: "include" })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiSuccess<T>> {
  const { body, query, headers, _retry, ...init } = options;

  const res = await fetch(buildUrl(path, query), {
    ...init,
    credentials: "include", // web auth rides on the backend's httpOnly cookies
    headers: { ...(body !== undefined && { "Content-Type": "application/json" }), ...headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !_retry && !path.startsWith("/auth/")) {
    if (await refreshSession()) return request<T>(path, { ...options, _retry: true });
    if (typeof window !== "undefined") window.location.assign("/login");
  }

  const json = (await res.json().catch(() => null)) as ApiSuccess<T> | ApiFailure | null;

  if (!res.ok || !json?.success) {
    const failure = json && !json.success ? json : null;
    throw new ApiError(failure?.message ?? (res.statusText || "Request failed"), res.status, failure?.errorSources);
  }
  return json;
}

export const api = {
  get: <T>(path: string, query?: Query) => request<T>(path, { method: "GET", query }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: "PUT", body }),
  delete: <T>(path: string, body?: unknown) => request<T>(path, { method: "DELETE", body }),
};
