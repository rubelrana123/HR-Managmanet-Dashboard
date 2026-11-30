import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({ message = "No Data Set Yet!", className }: { message?: string; className?: string }) {
  return (
    <div className={cn("flex h-full min-h-40 flex-col items-center justify-center gap-3 p-6", className)}>
      <span className="flex size-16 items-center justify-center rounded-full bg-primary-25">
        <Inbox className="size-8 text-primary-200" strokeWidth={1.5} />
      </span>
      <p className="text-sm text-ink-faint">{message}</p>
    </div>
  );
}
