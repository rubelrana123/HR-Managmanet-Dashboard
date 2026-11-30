"use client";

import { KeyRound, LogOut } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { Avatar } from "@/components/ui";
import { useLogout, useSession } from "@/features/auth";
import { useClickOutside } from "@/hooks/use-click-outside";

const roleLabel = (r?: string) => r?.replace("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export function UserMenu() {
  const { data: user } = useSession();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  const name = user?.name ?? user?.email ?? "Admin";

  return (
    <div ref={ref} className="relative">
      <button aria-label="Account" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="rounded-full">
        <Avatar name={name} src={user?.image} size={36} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-sm bg-surface py-1.5 shadow-dropdown ring-1 ring-line">
          <div className="border-b border-line px-4 pb-2.5 pt-1">
            <p className="truncate text-sm font-medium text-ink">{name}</p>
            <p className="text-xs text-ink-muted">{roleLabel(user?.role) ?? "—"}</p>
          </div>
          <button className="flex w-full items-center gap-2 px-4 py-2 text-sm text-ink-body hover:bg-primary-25">
            <KeyRound className="size-4" strokeWidth={1.5} /> Change Password
          </button>
          <button
            onClick={() => logout.mutate()}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-danger hover:bg-danger/5"
          >
            <LogOut className="size-4" strokeWidth={1.5} /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
