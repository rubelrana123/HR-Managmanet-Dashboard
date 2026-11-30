import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "success" | "danger" | "info" | "orange" | "chip";

const tones: Record<Tone, string> = {
  primary: "bg-primary-400 text-white",
  success: "bg-success-strong text-white",
  danger: "bg-danger text-white",
  info: "bg-info text-ink-strong",
  orange: "bg-accent-orange text-white",
  chip: "bg-primary-tint text-primary",
};

export function Badge({ tone = "chip", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex min-w-6 items-center justify-center rounded-pill px-2 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
