"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
import type { LoginInput } from "../schema";
import type { AuthUser, LoginResponse } from "../types";

export const authKeys = {
  me: ["auth", "me"] as const,
};

export const authApi = {
  login: (input: LoginInput) => api.post<LoginResponse>("/auth/login", input),
  me: () => api.get<AuthUser>("/auth/me"),
  logout: () => api.post<null>("/auth/logout"),
};

export function useSession() {
  return useQuery({ queryKey: authKeys.me, queryFn: async () => (await authApi.me()).data });
}

export function useLogin() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ data }) => {
      qc.setQueryData(authKeys.me, data.user);
      router.replace("/");
      router.refresh();
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      qc.clear();
      router.replace("/login");
    },
  });
}
